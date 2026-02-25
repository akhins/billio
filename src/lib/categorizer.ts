// Rule-based categorization for Turkish invoices/receipts

const CATEGORY_RULES: Record<string, string[]> = {
    'Market': [
        'migros', 'bim', 'a101', 'şok', 'carrefour', 'metro', 'macro',
        'market', 'süpermarket', 'bakkal', 'manav', 'kasap', 'süt', 'ekmek',
        'yoğurt', 'peynir', 'meyve', 'sebze', 'gıda', 'file', 'sok',
    ],
    'Restoran': [
        'restoran', 'restaurant', 'cafe', 'kafe', 'kahve', 'starbucks',
        'mcdonalds', 'burger', 'pizza', 'kebap', 'döner', 'lokanta',
        'yemek', 'fast food', 'bistro',
    ],
    'Ulaşım': [
        'akaryakıt', 'benzin', 'dizel', 'shell', 'bp', 'opet', 'petrol',
        'otopark', 'taksi', 'uber', 'otobüs', 'metro', 'bilet', 'ulaşım',
        'istanbulkart', 'hgs', 'ogs', 'köprü',
    ],
    'Elektronik': [
        'teknosa', 'mediamarkt', 'vatan', 'apple', 'samsung', 'telefon',
        'bilgisayar', 'laptop', 'tablet', 'kulaklık', 'elektronik',
    ],
    'Giyim': [
        'lcw', 'h&m', 'zara', 'mango', 'koton', 'defacto', 'boyner',
        'giyim', 'ayakkabı', 'terlik', 'çanta', 'kıyafet',
    ],
    'Ev': [
        'ikea', 'bauhaus', 'koçtaş', 'ev', 'mobilya', 'dekorasyon',
        'temizlik', 'deterjan', 'çamaşır', 'bulaşık',
    ],
    'Sağlık': [
        'eczane', 'pharmacy', 'hastane', 'hospital', 'ilaç', 'sağlık',
        'doktor', 'klinik', 'diş', 'göz', 'vitamin',
    ],
    'Faturalar': [
        'elektrik', 'su', 'doğalgaz', 'internet', 'telefon faturası',
        'aidat', 'kira', 'sigorta', 'abonelik',
    ],
    'Eğlence': [
        'sinema', 'tiyatro', 'konser', 'eğlence', 'netflix', 'spotify',
        'oyun', 'kitap', 'dergi',
    ],
};

export function categorizeItem(name: string, merchantName?: string | null): string {
    const searchText = `${name} ${merchantName || ''}`.toLowerCase().trim();

    for (const [category, keywords] of Object.entries(CATEGORY_RULES)) {
        for (const keyword of keywords) {
            if (searchText.includes(keyword.toLowerCase())) {
                return category;
            }
        }
    }

    return 'Diğer';
}

export function categorizeInvoice(merchantName: string | null, items: { name: string }[]): string {
    // Try merchant-level categorization first
    if (merchantName) {
        const merchantCategory = categorizeItem(merchantName);
        if (merchantCategory !== 'Diğer') return merchantCategory;
    }

    // Try item-level: pick most frequent category
    if (items.length > 0) {
        const categoryCounts: Record<string, number> = {};
        items.forEach((item) => {
            const cat = categorizeItem(item.name, merchantName);
            categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        });

        const sorted = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
        if (sorted[0] && sorted[0][0] !== 'Diğer') return sorted[0][0];
    }

    return 'Diğer';
}

export const ALL_CATEGORIES = [
    'Market',
    'Restoran',
    'Ulaşım',
    'Elektronik',
    'Giyim',
    'Ev',
    'Sağlık',
    'Faturalar',
    'Eğlence',
    'Diğer',
];
