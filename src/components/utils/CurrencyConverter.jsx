import { base44 } from "@/api/base44Client";

// Cache durations
const DB_CACHE_DURATION = 3 * 60 * 60 * 1000; // 3 hours (shared across all users)
const MEM_CACHE_DURATION = 10 * 60 * 1000;     // 10 minutes (in-session)

// In-memory cache (fastest — avoids repeated DB reads within same session)
let memoryCache = null;

// Flag to indicate if fallback rates are being used
export let usingFallbackRates = false;

function isExpired(isoTimestamp, duration) {
    return !isoTimestamp || (Date.now() - new Date(isoTimestamp).getTime()) > duration;
}

// Get exchange rates in USD base (universal converter)
export async function getExchangeRates() {
    // 1. Check in-memory cache first
    if (memoryCache && !isExpired(memoryCache.fetched_at, MEM_CACHE_DURATION)) {
        return memoryCache.rates;
    }

    // 2. Check shared DB cache
    try {
        const records = await base44.entities.ExchangeRateCache.list('-fetched_at', 1);
        const record = records?.[0];
        if (record && !isExpired(record.fetched_at, DB_CACHE_DURATION)) {
            const rates = JSON.parse(record.rates_json);
            memoryCache = { rates, fetched_at: record.fetched_at };
            usingFallbackRates = false;
            return rates;
        }
    } catch {}

    // 3. Fetch fresh rates from API
    try {
        // Using open.er-api.com — free, no API key required
        const res = await fetch("https://open.er-api.com/v6/latest/USD");
        const data = await res.json();

        if (data.result !== "success") throw new Error("API returned non-success result");

        const rates = { USD: 1, ...data.rates };
        const fetched_at = new Date().toISOString();

        // Save to shared DB (upsert: delete old, insert new)
        try {
            const existing = await base44.entities.ExchangeRateCache.list('-fetched_at', 1);
            if (existing?.[0]) {
                await base44.entities.ExchangeRateCache.update(existing[0].id, {
                    rates_json: JSON.stringify(rates),
                    fetched_at
                });
            } else {
                await base44.entities.ExchangeRateCache.create({
                    rates_json: JSON.stringify(rates),
                    fetched_at
                });
            }
        } catch {}

        memoryCache = { rates, fetched_at };
        usingFallbackRates = false;
        return rates;
    } catch (error) {
        console.error("Failed to fetch live exchange rates:", error);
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