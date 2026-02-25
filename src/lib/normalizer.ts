/**
 * Normalize Turkish-format amounts: "1.234,56" → 1234.56
 */
export function normalizeAmount(raw: string | number | null | undefined): number | null {
    if (raw === null || raw === undefined) return null;
    if (typeof raw === 'number') return raw;

    let cleaned = raw.trim();
    // Remove currency symbols
    cleaned = cleaned.replace(/[₺$€£¥TRY]/gi, '').trim();
    // Remove whitespace
    cleaned = cleaned.replace(/\s/g, '');

    // Turkish format: 1.234,56 → 1234.56
    if (cleaned.includes(',') && cleaned.includes('.')) {
        // Check if comma comes after dot (Turkish format)
        if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
            cleaned = cleaned.replace(/\./g, '').replace(',', '.');
        } else {
            // US format: 1,234.56
            cleaned = cleaned.replace(/,/g, '');
        }
    } else if (cleaned.includes(',')) {
        // Could be "1234,56" (decimal comma) or "1,234" (thousands)
        const parts = cleaned.split(',');
        if (parts[parts.length - 1].length <= 2) {
            cleaned = cleaned.replace(',', '.');
        } else {
            cleaned = cleaned.replace(',', '');
        }
    }

    const num = parseFloat(cleaned);
    return isNaN(num) ? null : Math.round(num * 100) / 100;
}

/**
 * Normalize date string to ISO format
 */
export function normalizeDate(raw: string | null | undefined): string | null {
    if (!raw) return null;

    // Try ISO format first
    const isoMatch = raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
        return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
    }

    // Turkish format: DD.MM.YYYY or DD/MM/YYYY
    const trMatch = raw.match(/(\d{1,2})[./](\d{1,2})[./](\d{4})/);
    if (trMatch) {
        return `${trMatch[3]}-${trMatch[2].padStart(2, '0')}-${trMatch[1].padStart(2, '0')}`;
    }

    // Short year: DD.MM.YY
    const shortMatch = raw.match(/(\d{1,2})[./](\d{1,2})[./](\d{2})\b/);
    if (shortMatch) {
        const year = parseInt(shortMatch[3]) > 50 ? `19${shortMatch[3]}` : `20${shortMatch[3]}`;
        return `${year}-${shortMatch[2].padStart(2, '0')}-${shortMatch[1].padStart(2, '0')}`;
    }

    return null;
}

/**
 * Detect currency from text
 */
export function detectCurrency(text: string): string {
    if (/[$]/.test(text) || /USD/i.test(text)) return 'USD';
    if (/[€]/.test(text) || /EUR/i.test(text)) return 'EUR';
    if (/[£]/.test(text) || /GBP/i.test(text)) return 'GBP';
    return 'TRY';
}
