import { base44 } from "@/api/base44Client";

// Cache for exchange rates (valid for 1 hour)
let ratesCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export async function getExchangeRates() {
    const now = Date.now();
    
    // Return cached rates if still valid
    if (ratesCache && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
        return ratesCache;
    }

    try {
        const prompt = `Provide current exchange rates to SGD (Singapore Dollar) for the following currencies. Return ONLY a JSON object with currency codes as keys and exchange rates as values. No explanations, just the JSON.

Currencies needed: USD, EUR, GBP, JPY, AUD, CAD, CHF, CNY, HKD, MYR, THB, IDR, PHP, VND, KRW, INR

Format:
{
  "USD": 1.35,
  "EUR": 1.45,
  ...
}`;

        const response = await base44.integrations.Core.InvokeLLM({
            prompt,
            add_context_from_internet: true,
            response_json_schema: {
                type: "object",
                properties: {
                    USD: { type: "number" },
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

        ratesCache = { ...response, SGD: 1 }; // SGD to SGD is always 1
        cacheTimestamp = now;
        return ratesCache;
    } catch (error) {
        console.error("Failed to fetch exchange rates:", error);
        // Fallback to approximate rates if API fails
        return {
            SGD: 1,
            USD: 1.35,
            EUR: 1.45,
            GBP: 1.70,
            JPY: 0.0092,
            AUD: 0.88,
            CAD: 0.98,
            CHF: 1.52,
            CNY: 0.19,
            HKD: 0.17,
            MYR: 0.30,
            THB: 0.038,
            IDR: 0.000086,
            PHP: 0.024,
            VND: 0.000054,
            KRW: 0.0010,
            INR: 0.016
        };
    }
}

export async function convertToSGD(amount, fromCurrency) {
    if (!amount || !fromCurrency) return 0;
    if (fromCurrency === "SGD") return amount;
    
    const rates = await getExchangeRates();
    const rate = rates[fromCurrency] || 1;
    return amount * rate;
}

export function formatSGD(value) {
    return new Intl.NumberFormat('en-SG', {
        style: 'currency',
        currency: 'SGD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}

export function formatCurrency(value, currency = 'SGD') {
    if (currency === 'SGD') return formatSGD(value);
    
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}