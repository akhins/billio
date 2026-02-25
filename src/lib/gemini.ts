import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface ExtractedInvoice {
    merchantName: string | null;
    invoiceDate: string | null;
    total: number | null;
    currency: string;
    tax: number | null;
    paymentMethod: string | null;
    items: ExtractedItem[];
    confidence: number;
    rawText: string;
    needsReview: boolean;
    reviewReasons: string[];
}

export interface ExtractedItem {
    name: string;
    qty: number;
    unitPrice: number | null;
    totalPrice: number;
    confidence: number;
}

const EXTRACTION_PROMPT = `Sen bir fatura/fiş analiz uzmanısın. Verilen fatura/fiş görüntüsünden aşağıdaki bilgileri çıkar.

KURALLAR:
- Sadece görüntüde açıkça görünen bilgileri çıkar
- Tahmin yapma, görünmeyen bilgileri UYDURMA
- Bulunamayan alanlar için null döndür
- Tarihleri ISO 8601 formatında döndür (YYYY-MM-DD)
- Tutarları sayı olarak döndür (virgül yerine nokta kullan)
- Para birimi sembolünü tanımla (varsayılan TRY)
- Her alan için 0-1 arası güven skoru ver

JSON formatında döndür:
{
  "merchantName": "string veya null",
  "invoiceDate": "YYYY-MM-DD veya null",
  "total": sayı veya null,
  "currency": "TRY",
  "tax": sayı veya null,
  "paymentMethod": "string veya null",
  "items": [
    {
      "name": "ürün adı",
      "qty": sayı,
      "unitPrice": sayı veya null,
      "totalPrice": sayı,
      "confidence": 0.0-1.0
    }
  ],
  "confidence": 0.0-1.0,
  "rawText": "tüm okunan metin"
}

SADECE JSON döndür, başka açıklama yapma.`;

export async function extractInvoice(
    imageBase64: string,
    mimeType: string
): Promise<ExtractedInvoice> {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const result = await model.generateContent([
        EXTRACTION_PROMPT,
        {
            inlineData: {
                data: imageBase64,
                mimeType: mimeType,
            },
        },
    ]);

    const responseText = result.response.text();

    // Parse JSON from response (handle markdown code blocks)
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
        jsonStr = jsonMatch[1].trim();
    }

    let parsed;
    try {
        parsed = JSON.parse(jsonStr);
    } catch {
        throw new Error('AI yanıtı geçerli JSON değil: ' + responseText.substring(0, 200));
    }

    // Validate and compute totals
    const reviewReasons: string[] = [];
    let needsReview = false;

    if (parsed.items && parsed.items.length > 0 && parsed.total) {
        const itemsSum = parsed.items.reduce(
            (sum: number, item: ExtractedItem) => sum + (item.totalPrice || 0),
            0
        );
        const diff = Math.abs(itemsSum - parsed.total);
        const tolerance = parsed.total * 0.02; // 2% tolerance
        if (diff > tolerance && diff > 0.5) {
            needsReview = true;
            reviewReasons.push(
                `Kalem toplamı (${itemsSum.toFixed(2)}) ile fiş toplamı (${parsed.total.toFixed(2)}) uyuşmuyor`
            );
        }
    }

    if (parsed.confidence && parsed.confidence < 0.6) {
        needsReview = true;
        reviewReasons.push('Genel güven skoru düşük');
    }

    if (!parsed.merchantName) {
        reviewReasons.push('Mağaza adı tespit edilemedi');
    }

    if (!parsed.invoiceDate) {
        reviewReasons.push('Tarih tespit edilemedi');
    }

    if (!parsed.total) {
        needsReview = true;
        reviewReasons.push('Toplam tutar tespit edilemedi');
    }

    return {
        merchantName: parsed.merchantName || null,
        invoiceDate: parsed.invoiceDate || null,
        total: parsed.total || null,
        currency: parsed.currency || 'TRY',
        tax: parsed.tax || null,
        paymentMethod: parsed.paymentMethod || null,
        items: (parsed.items || []).map((item: ExtractedItem) => ({
            name: item.name,
            qty: item.qty || 1,
            unitPrice: item.unitPrice || null,
            totalPrice: item.totalPrice || 0,
            confidence: item.confidence || 0.5,
        })),
        confidence: parsed.confidence || 0.5,
        rawText: parsed.rawText || '',
        needsReview,
        reviewReasons,
    };
}

export async function generateInsights(
    invoices: {
        merchantName: string | null;
        total: number | null;
        category: string | null;
        invoiceDate: Date | null;
        items: { name: string; totalPrice: number | null; category: string | null }[];
    }[],
    month: string,
    year: string
): Promise<string> {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const totalSpend = invoices.reduce((s, inv) => s + (inv.total || 0), 0);
    const merchantCounts: Record<string, number> = {};
    const categoryCounts: Record<string, number> = {};

    invoices.forEach((inv) => {
        if (inv.merchantName) {
            merchantCounts[inv.merchantName] = (merchantCounts[inv.merchantName] || 0) + (inv.total || 0);
        }
        if (inv.category) {
            categoryCounts[inv.category] = (categoryCounts[inv.category] || 0) + (inv.total || 0);
        }
    });

    const dataSummary = JSON.stringify({
        ay: month,
        yil: year,
        toplamHarcama: totalSpend.toFixed(2),
        faturaAdet: invoices.length,
        magazalar: merchantCounts,
        kategoriler: categoryCounts,
    });

    const prompt = `Aşağıdaki aylık harcama verisini analiz et ve Türkçe olarak kısa, uygulanabilir öneriler sun.

VERİ:
${dataSummary}

KURALLAR:
- Sadece veride var olan harcamaları referans al
- Olmayan harcamalar uydurma
- Samimi ama yargılamayan bir dil kullan
- 4-6 madde halinde öneriler sun
- Her öneride veriyi referans al
- Aşağıdaki başlıklar altında yaz:

1. 💰 En Büyük Harcama Kalemleri
2. 📈 Dikkat Çekici Noktalar
3. 🔄 Tekrarlayan Harcamalar
4. 💡 Tasarruf Önerileri

Kısa ve öz ol. Markdown formatında yaz.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
}
