import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const INDICES = [
    { symbol: "^GSPC", name: "S&P 500", region: "US" },
    { symbol: "^DJI", name: "Dow Jones", region: "US" },
    { symbol: "^IXIC", name: "NASDAQ", region: "US" },
    { symbol: "^FTSE", name: "FTSE 100", region: "UK" },
    { symbol: "^N225", name: "Nikkei 225", region: "Japan" },
    { symbol: "^HSI", name: "Hang Seng", region: "HK" },
    { symbol: "^STI", name: "STI", region: "Singapore" },
    { symbol: "^KLSE", name: "KLCI", region: "Malaysia" },
    { symbol: "^AORD", name: "ASX 200", region: "Australia" },
    { symbol: "^GDAXI", name: "DAX", region: "Germany" },
];

// In-memory cache with 10-minute TTL
const cache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;

function cacheGet(key) {
    const entry = cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts > CACHE_TTL_MS) { cache.delete(key); return null; }
    return entry.data;
}

function cacheSet(key, data) {
    cache.set(key, { data, ts: Date.now() });
}

const YF_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
    'Accept-Encoding': 'gzip, deflate, br',
    'Referer': 'https://finance.yahoo.com/',
    'Origin': 'https://finance.yahoo.com',
};

// Get a crumb + cookie pair required by Yahoo Finance API
let yfCookie = null;
let yfCrumb = null;

async function getYahooCrumb(force = false) {
    if (!force && yfCookie && yfCrumb) return { cookie: yfCookie, crumb: yfCrumb };
    // Step 1: get cookie
    const cookieRes = await fetch('https://fc.yahoo.com', { headers: YF_HEADERS, redirect: 'follow' });
    const setCookie = cookieRes.headers.get('set-cookie') || '';
    yfCookie = setCookie.split(';')[0];

    // Step 2: get crumb
    const crumbRes = await fetch('https://query1.finance.yahoo.com/v1/test/getcrumb', {
        headers: { ...YF_HEADERS, 'Cookie': yfCookie }
    });
    yfCrumb = await crumbRes.text();
    if (!yfCrumb || yfCrumb.includes('<')) {
        // Invalid crumb response, clear and throw
        yfCookie = null;
        yfCrumb = null;
        throw new Error('Failed to obtain Yahoo Finance crumb');
    }
    return { cookie: yfCookie, crumb: yfCrumb };
}

async function fetchWithRetry(urlFn) {
    try {
        const { cookie, crumb } = await getYahooCrumb();
        const url = urlFn(crumb);
        const res = await fetch(url, { headers: { ...YF_HEADERS, 'Cookie': cookie } });
        if (res.status === 401 || res.status === 403) {
            // Crumb expired — force refresh and retry once
            yfCookie = null; yfCrumb = null;
            const { cookie: c2, crumb: cr2 } = await getYahooCrumb(true);
            const res2 = await fetch(urlFn(cr2), { headers: { ...YF_HEADERS, 'Cookie': c2 } });
            return res2;
        }
        return res;
    } catch {
        yfCookie = null; yfCrumb = null;
        throw new Error('Yahoo Finance unavailable');
    }
}

async function fetchYahooQuote(symbols) {
    const joined = symbols.join(',');
    const res = await fetchWithRetry(crumb =>
        `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(joined)}&crumb=${encodeURIComponent(crumb)}&fields=regularMarketPrice,regularMarketChange,regularMarketChangePercent,shortName,longName,regularMarketDayHigh,regularMarketDayLow,regularMarketVolume,marketCap,fiftyTwoWeekHigh,fiftyTwoWeekLow,regularMarketOpen,regularMarketPreviousClose,currency,market`
    );
    if (!res.ok) throw new Error(`Yahoo Finance error: ${res.status}`);
    const data = await res.json();
    return data.quoteResponse?.result || [];
}

async function fetchYahooChart(symbol, range, interval) {
    const res = await fetchWithRetry(crumb =>
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false&crumb=${encodeURIComponent(crumb)}`
    );
    if (!res.ok) throw new Error(`Yahoo chart error: ${res.status}`);
    const data = await res.json();
    return data.chart?.result?.[0] || null;
}

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();
        const { action, symbol, symbols, range = "1mo", interval = "1d" } = body;

        if (action === "indices") {
            const cacheKey = "indices";
            const cached = cacheGet(cacheKey);
            if (cached) return Response.json(cached);

            const syms = INDICES.map(i => i.symbol);
            const quotes = await fetchYahooQuote(syms);
            const results = INDICES.map(idx => {
                const q = quotes.find(q => q.symbol === idx.symbol) || {};
                return {
                    symbol: idx.symbol,
                    name: idx.name,
                    region: idx.region,
                    price: q.regularMarketPrice,
                    change: q.regularMarketChange,
                    changePercent: q.regularMarketChangePercent,
                    currency: q.currency || "USD",
                };
            });
            const payload = { indices: results };
            cacheSet(cacheKey, payload);
            return Response.json(payload);
        }

        if (action === "search") {
            const { query } = body;
            const cacheKey = `search:${query}`;
            const cached = cacheGet(cacheKey);
            if (cached) return Response.json(cached);

            const res = await fetchWithRetry(crumb =>
                `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=8&newsCount=0&enableFuzzyQuery=false&enableNavLinks=false&crumb=${encodeURIComponent(crumb)}`
            );
            const data = await res.json();
            const quotes = (data.quotes || []).filter(q => q.quoteType === 'EQUITY' || q.quoteType === 'ETF' || q.quoteType === 'INDEX');
            const payload = { results: quotes.slice(0, 8) };
            cacheSet(cacheKey, payload);
            return Response.json(payload);
        }

        if (action === "quote") {
            const syms = Array.isArray(symbols) ? symbols : [symbol];
            const cacheKey = `quote:${syms.join(",")}`;
            const cached = cacheGet(cacheKey);
            if (cached) return Response.json(cached);

            const quotes = await fetchYahooQuote(syms);
            const payload = { quotes };
            cacheSet(cacheKey, payload);
            return Response.json(payload);
        }

        if (action === "chart") {
            const cacheKey = `chart:${symbol}:${range}`;
            const cached = cacheGet(cacheKey);
            if (cached) return Response.json(cached);

            const rangeMap = {
                "1d": { range: "1d", interval: "5m" },
                "1w": { range: "5d", interval: "60m" },
                "1mo": { range: "1mo", interval: "1d" },
                "3mo": { range: "3mo", interval: "1d" },
                "1y": { range: "1y", interval: "1wk" },
                "5y": { range: "5y", interval: "1mo" },
            };
            const r = rangeMap[range] || rangeMap["1mo"];
            const chartData = await fetchYahooChart(symbol, r.range, r.interval);
            if (!chartData) return Response.json({ error: "No chart data" }, { status: 404 });

            const timestamps = chartData.timestamp || [];
            const closes = chartData.indicators?.quote?.[0]?.close || [];
            const opens = chartData.indicators?.quote?.[0]?.open || [];
            const highs = chartData.indicators?.quote?.[0]?.high || [];
            const lows = chartData.indicators?.quote?.[0]?.low || [];
            const volumes = chartData.indicators?.quote?.[0]?.volume || [];
            const meta = chartData.meta || {};

            const points = timestamps.map((ts, i) => ({
                date: new Date(ts * 1000).toISOString(),
                close: closes[i],
                open: opens[i],
                high: highs[i],
                low: lows[i],
                volume: volumes[i],
            })).filter(p => p.close != null);

            // Also fetch quote for key stats
            const quotes = await fetchYahooQuote([symbol]);
            const q = quotes[0] || {};

            const payload = {
                symbol,
                meta: {
                    currency: meta.currency,
                    exchangeName: meta.exchangeName,
                    fullExchangeName: meta.fullExchangeName,
                    longName: meta.longName,
                    shortName: meta.shortName || q.shortName,
                    regularMarketPrice: meta.regularMarketPrice,
                    previousClose: meta.chartPreviousClose,
                    fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh,
                    fiftyTwoWeekLow: meta.fiftyTwoWeekLow,
                },
                quote: q,
                points,
            };
            cacheSet(cacheKey, payload);
            return Response.json(payload);
        }

        if (action === "analysis") {
            // Get quote details for analysis summary
            const syms = [symbol];
            const quotes = await fetchYahooQuote(syms);
            const q = quotes[0] || {};
            
            // Use LLM for analysis text
            const analysisPrompt = `Provide a brief 3-4 sentence fundamental analysis for the stock/index "${q.shortName || q.longName || symbol}" (${symbol}). 
Current price: ${q.regularMarketPrice} ${q.currency}. 
52-week range: ${q.fiftyTwoWeekLow} - ${q.fiftyTwoWeekHigh}.
Market cap: ${q.marketCap ? (q.marketCap / 1e9).toFixed(2) + 'B' : 'N/A'}.
Keep it educational, factual, and mention relevant risks. Do not give buy/sell recommendations.`;

            const llmResult = await base44.asServiceRole.integrations.Core.InvokeLLM({ 
                prompt: analysisPrompt 
            });

            // Build financial report links
            const ticker = symbol.replace('^', '');
            const links = [
                { label: "Yahoo Finance", url: `https://finance.yahoo.com/quote/${symbol}` },
                { label: "Annual Report (SEC)", url: `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&company=${ticker}&type=10-K&dateb=&owner=include&count=10` },
                { label: "Macrotrends", url: `https://www.macrotrends.net/stocks/charts/${ticker}/financials` },
                { label: "Simply Wall St", url: `https://simplywall.st/stocks/${q.market || 'us'}/${ticker}` },
                { label: "Wisesheets", url: `https://wisesheets.io/financial-statements/${ticker}` },
            ];

            return Response.json({
                quote: q,
                analysis: llmResult,
                links,
            });
        }

        return Response.json({ error: "Unknown action" }, { status: 400 });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});