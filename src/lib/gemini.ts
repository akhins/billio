import { GoogleGenerativeAI } from "@google/generative-ai";

type GenerateContentInput =
    Parameters<ReturnType<GoogleGenerativeAI["getGenerativeModel"]>["generateContent"]>[0];

function requireApiKey(): string {
    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY eksik. .env dosyana GEMINI_API_KEY ekleyip serverı yeniden başlat.");
    }
    return apiKey;
}

function normalizeModelName(name: string): string {
    // Accept: "models/gemini-2.5-flash" or "gemini-2.5-flash"
    return name.trim().replace(/^models\//, "");
}

async function listGenerateContentModels(apiKey: string): Promise<string[]> {
    // Gemini Developer API models.list (v1beta)
    // Docs: https://generativelanguage.googleapis.com/v1beta/models  :contentReference[oaicite:2]{index=2}
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url);
    if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`models.list başarısız: HTTP ${res.status} ${res.statusText}. ${body.slice(0, 200)}`);
    }

    const data = (await res.json()) as {
        models?: { name?: string; supportedActions?: string[] }[];
    };

    const models = (data.models || [])
        .filter((m) => (m.supportedActions || []).includes("generateContent"))
        .map((m) => normalizeModelName(m.name || ""))
        .filter(Boolean);

    // Uniq
    return Array.from(new Set(models));
}

async function getModelCandidates(apiKey: string): Promise<string[]> {
    const envModel = normalizeModelName(process.env.GEMINI_MODEL || "");

    // "Güvenli" başlangıç adayları (stable + yaygın alias)
    // Not: Model isimleri zamanla değişebilir; asıl kaynak listModels. :contentReference[oaicite:3]{index=3}
    const preferred = [
        envModel,
        "gemini-2.5-flash",
        "gemini-flash-latest",
    ].filter(Boolean);

    // API'den gerçekten desteklenenleri çek (404 riskini minimize eder)
    let available: string[] = [];
    try {
        available = await listGenerateContentModels(apiKey);
    } catch {
        // list başarısızsa yine preferred ile deneyeceğiz
        available = [];
    }

    // Önce preferred içinde API'nin bildiklerini öne al, sonra kalanları ekle
    const preferredInAvailable = preferred.filter((m) => available.includes(m));
    const fallbackPool = available.filter((m) => !preferredInAvailable.includes(m));

    // Çok şişmesin diye fallback’i makul sınırla
    const merged = [...preferredInAvailable, ...preferred.filter((m) => !preferredInAvailable.includes(m)), ...fallbackPool.slice(0, 10)];

    return Array.from(new Set(merged)).filter(Boolean);
}

async function generateContentWithFallback(contents: GenerateContentInput) {
    const apiKey = requireApiKey();
    const genAI = new GoogleGenerativeAI(apiKey);

    const candidates = await getModelCandidates(apiKey);
    let lastErr: unknown;

    for (const modelName of candidates) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            return await model.generateContent(contents);
        } catch (e: any) {
            // Hangi modelde patladığını loglamak debug'ı kolaylaştırır
            lastErr = new Error(
                `[${modelName}] ${e?.message || String(e)}`
            );
        }
    }

    const suffix = lastErr instanceof Error ? ` Detay: ${lastErr.message}` : "";
    throw new Error(`Gemini isteği başarısız. Denenen modeller: ${candidates.join(", ")}.${suffix}`);
}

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

export async function extractInvoice(imageBase64: string, mimeType: string): Promise<ExtractedInvoice> {
    const result = await generateContentWithFallback([
        EXTRACTION_PROMPT,
        {
            inlineData: {
                data: imageBase64,
                mimeType,
            },
        },
    ]);

    const responseText = result.response.text();

    // Parse JSON from response (handle markdown code blocks)
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) jsonStr = jsonMatch[1].trim();

    let parsed: any;
    try {
        parsed = JSON.parse(jsonStr);
    } catch {
        throw new Error("AI yanıtı geçerli JSON değil: " + responseText.substring(0, 200));
    }

    // Validate and compute totals
    const reviewReasons: string[] = [];
    let needsReview = false;

    if (Array.isArray(parsed.items) && parsed.items.length > 0 && typeof parsed.total === "number") {
        const itemsSum = parsed.items.reduce((sum: number, item: ExtractedItem) => sum + (item?.totalPrice || 0), 0);
        const diff = Math.abs(itemsSum - parsed.total);
        const tolerance = parsed.total * 0.02; // 2% tolerance
        if (diff > tolerance && diff > 0.5) {
            needsReview = true;
            reviewReasons.push(
                `Kalem toplamı (${itemsSum.toFixed(2)}) ile fiş toplamı (${parsed.total.toFixed(2)}) uyuşmuyor`
            );
        }
    }

    if (typeof parsed.confidence === "number" && parsed.confidence < 0.6) {
        needsReview = true;
        reviewReasons.push("Genel güven skoru düşük");
    }

    if (!parsed.merchantName) reviewReasons.push("Mağaza adı tespit edilemedi");
    if (!parsed.invoiceDate) reviewReasons.push("Tarih tespit edilemedi");

    if (parsed.total == null) {
        needsReview = true;
        reviewReasons.push("Toplam tutar tespit edilemedi");
    }

    return {
        merchantName: parsed.merchantName || null,
        invoiceDate: parsed.invoiceDate || null,
        total: typeof parsed.total === "number" ? parsed.total : null,
        currency: parsed.currency || "TRY",
        tax: typeof parsed.tax === "number" ? parsed.tax : null,
        paymentMethod: parsed.paymentMethod || null,
        items: (parsed.items || []).map((item: ExtractedItem) => ({
            name: item?.name || "",
            qty: item?.qty || 1,
            unitPrice: item?.unitPrice ?? null,
            totalPrice: item?.totalPrice || 0,
            confidence: item?.confidence || 0.5,
        })),
        confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0.5,
        rawText: parsed.rawText || "",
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
    const totalSpend = invoices.reduce((s, inv) => s + (inv.total || 0), 0);
    const merchantCounts: Record<string, number> = {};
    const categoryCounts: Record<string, number> = {};

    invoices.forEach((inv) => {
        if (inv.merchantName) merchantCounts[inv.merchantName] = (merchantCounts[inv.merchantName] || 0) + (inv.total || 0);
        if (inv.category) categoryCounts[inv.category] = (categoryCounts[inv.category] || 0) + (inv.total || 0);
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

    const result = await generateContentWithFallback(prompt);
    return result.response.text();
}