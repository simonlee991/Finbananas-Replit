import { base44 } from "@/api/base44Client";

// Cache for exchange rates (valid for 1 hour)
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour
const CACHE_KEY = 'fx_rates_cache';

// In-memory cache (for same-session calls)
let memoryCache = null;

// Flag to indicate if fallback rates are being used
export let usingFallbackRates = false;

function loadCache() {
    if (memoryCache) return memoryCache;
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.timestamp && (Date.now() - parsed.timestamp) < CACHE_DURATION) {
                memoryCache = parsed;
                return memoryCache;
            }
        }
    } catch {}
    return null;
}

function saveCache(rates) {
    const entry = { rates, timestamp: Date.now() };
    memoryCache = entry;
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(entry)); } catch {}
}

// Get exchange rates in USD base (universal converter)
export async function getExchangeRates() {
    const cached = loadCache();
    if (cached) return cached.rates;

    try {
        const prompt = `Provide current exchange rates with USD as base currency (1 USD = X currency). Return ONLY a JSON object with currency codes as keys and exchange rates as values. No explanations, just the JSON.

For example, if 1 USD = 1.35 SGD, then SGD: 1.35

Currencies needed: SGD, EUR, GBP, JPY, AUD, CAD, CHF, CNY, HKD, MYR, THB, IDR, PHP, VND, KRW, INR

Format:
{
  "USD": 1,
  "SGD": 1.35,
  "EUR": 0.92,
  ...
}`;

        const response = await base44.integrations.Core.InvokeLLM({
            prompt,
            add_context_from_internet: true,
            response_json_schema: {
                type: "object",
                properties: {
                    USD: { type: "number" },
                    SGD: { type: "number" },
                    EUR: { type: "number" },
                    GBP: { type: "number" },
                    JPY: { type: "number" },
                    AUD: { type: "number" },
                    CAD: { type: "number" },
                    CHF: { type: "number" },
                    CNY: { type: "number" },
                    HKD: { type: "number" },
                    MYR: { type: "number" },
                    THB: { type: "number" },
                    IDR: { type: "number" },
                    PHP: { type: "number" },
                    VND: { type: "number" },
                    KRW: { type: "number" },
                    INR: { type: "number" }
                }
            }
        });

        const rates = { ...response, USD: 1 };
        usingFallbackRates = false;
        saveCache(rates);
        return rates;
    } catch (error) {
        console.error("Failed to fetch exchange rates:", error);
        usingFallbackRates = true;
        // Fallback to approximate rates (USD base)
        return {
            USD: 1,
            SGD: 1.35,
            EUR: 0.92,
            GBP: 0.79,
            JPY: 149.50,
            AUD: 1.53,
            CAD: 1.36,
            CHF: 0.88,
            CNY: 7.24,
            HKD: 7.82,
            MYR: 4.47,
            THB: 34.50,
            IDR: 15750,
            PHP: 56.20,
            VND: 24450,
            KRW: 1320,
            INR: 83.20
        };
    }
}

// Convert from one currency to another using USD as intermediate
export async function convertCurrency(amount, fromCurrency, toCurrency) {
    if (!amount || !fromCurrency || !toCurrency) return 0;
    if (fromCurrency === toCurrency) return amount;
    
    const rates = await getExchangeRates();
    
    // Convert to USD first, then to target currency
    const amountInUSD = amount / (rates[fromCurrency] || 1);
    const amountInTarget = amountInUSD * (rates[toCurrency] || 1);
    
    return amountInTarget;
}

// Legacy function for backward compatibility
export async function convertToSGD(amount, fromCurrency) {
    return convertCurrency(amount, fromCurrency, 'SGD');
}

export function formatSGD(value) {
    return formatCurrency(value, 'SGD');
}

export function formatCurrency(value, currency = 'SGD') {
    const fractionDigits = ['JPY', 'KRW', 'VND', 'IDR'].includes(currency) ? 0 : 2;
    const symbolMap = {
        SGD: 'S$', USD: '$', EUR: '€', GBP: '£', JPY: '¥', AUD: 'A$',
        CAD: 'C$', CHF: 'CHF ', CNY: '¥', HKD: 'HK$', MYR: 'RM ',
        THB: '฿', IDR: 'Rp ', PHP: '₱', VND: '₫', KRW: '₩', INR: '₹'
    };
    const symbol = symbolMap[currency] || currency + ' ';
    const formatted = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits
    }).format(value);
    return `${symbol}${formatted}`;
}

export const SUPPORTED_CURRENCIES = [
    { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" },
    { code: "AUD", name: "Australian Dollar", symbol: "A$" },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
    { code: "CHF", name: "Swiss Franc", symbol: "CHF" },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
    { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$" },
    { code: "MYR", name: "Malaysian Ringgit", symbol: "RM" },
    { code: "THB", name: "Thai Baht", symbol: "฿" },
    { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp" },
    { code: "PHP", name: "Philippine Peso", symbol: "₱" },
    { code: "VND", name: "Vietnamese Dong", symbol: "₫" },
    { code: "KRW", name: "South Korean Won", symbol: "₩" },
    { code: "INR", name: "Indian Rupee", symbol: "₹" }
];