import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

// Convert amount from fromCurrency to toCurrency using USD-based rates
function convertAmount(amount, fromCurrency, toCurrency, rates) {
    if (!fromCurrency || !toCurrency || fromCurrency === toCurrency) return amount;
    const fromRate = rates[fromCurrency];
    const toRate = rates[toCurrency];
    if (!fromRate || !toRate) return amount;
    return (amount / fromRate) * toRate;
}

// Fallback rates (USD base)
const FALLBACK_RATES = { USD:1,SGD:1.35,EUR:0.92,GBP:0.79,JPY:149.5,AUD:1.53,CAD:1.36,CHF:0.88,CNY:7.24,HKD:7.82,MYR:4.7,THB:35.1,IDR:15700,PHP:56.5,VND:24500,KRW:1330,INR:83.1 };

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        const payload = await req.json().catch(() => ({}));
        const frequency = payload.frequency || 'monthly';
        const debugMode = payload.debug === true;

        const allSettingsRaw = await base44.asServiceRole.entities.UserSettings.list('-updated_date', 1000);
        const allSettings = allSettingsRaw.filter(s => s.newsletter_enabled === true && s.newsletter_frequency === frequency);

        if (!allSettings || allSettings.length === 0) {
            return Response.json({ message: 'No subscribers for this frequency', sent: 0, debug_total: allSettingsRaw.length });
        }

        // Fetch exchange rates
        let rates = FALLBACK_RATES;
        try {
            const cacheRecords = await base44.asServiceRole.entities.ExchangeRateCache.list('-fetched_at', 1);
            if (cacheRecords && cacheRecords.length > 0) {
                rates = JSON.parse(cacheRecords[0].rates_json);
            }
        } catch(e) { /* use fallback */ }

        const now = new Date();
        const currentMonth = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        const todayStr = now.toISOString().split('T')[0];

        let sent = 0;
        const debugInfo = [];

        for (const setting of allSettings) {
            const userEmail = setting.created_by;
            const currency = setting.base_currency || 'SGD';

            const [transactions, assets, liabilities] = await Promise.all([
                base44.asServiceRole.entities.Transaction.list('-date', 5000),
                base44.asServiceRole.entities.Asset.list('-updated_date', 1000),
                base44.asServiceRole.entities.Liability.list('-updated_date', 1000)
            ]);

            // Filter by user
            const userTransactions = transactions.filter(t => t.created_by === userEmail);
            const userAssets = assets.filter(a => a.created_by === userEmail);
            const userLiabilities = liabilities.filter(l => l.created_by === userEmail);

            if (debugMode) {
                debugInfo.push({
                    userEmail,
                    totalTransactions: userTransactions.length,
                    totalAssets: userAssets.length,
                    totalLiabilities: userLiabilities.length,
                    startOfMonth,
                    todayStr
                });
            }

            // All-time income & expenses (converted to user's base currency)
            const totalIncome = userTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + convertAmount(t.amount || 0, t.currency || 'SGD', currency, rates), 0);
            const totalExpenses = userTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + convertAmount(t.amount || 0, t.currency || 'SGD', currency, rates), 0);
            const savingsRate = totalIncome > 0 ? (((totalIncome - totalExpenses) / totalIncome) * 100).toFixed(1) : 0;

            // Net worth (converted to user's base currency)
            const netWorthAssets = userAssets.reduce((sum, a) => sum + convertAmount(a.value || 0, a.currency || 'SGD', currency, rates), 0);
            const netWorthLiabilities = userLiabilities.reduce((sum, l) => sum + convertAmount(l.balance || 0, l.currency || 'SGD', currency, rates), 0);
            const netWorth = netWorthAssets - netWorthLiabilities;

            if (debugMode) {
                debugInfo[debugInfo.length - 1] = {
                    ...debugInfo[debugInfo.length - 1],
                    monthlyTx: userTransactions.length,
                    totalIncome,
                    totalExpenses,
                    netWorthAssets,
                    netWorthLiabilities,
                    netWorth
                };
                continue; // skip sending in debug mode
            }

            const fmt = (n) => `${currency} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            const netWorthColor = netWorth >= 0 ? '#059669' : '#dc2626';
            const savingsColor = parseFloat(savingsRate) >= 20 ? '#059669' : parseFloat(savingsRate) >= 0 ? '#d97706' : '#dc2626';

            const subject = frequency === 'biweekly'
                ? `FinBananas Bi-Weekly Summary \u2013 ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                : `FinBananas Monthly Summary \u2013 ${currentMonth}`;

            const body = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">

  <div style="background:#1e3a5f;border-radius:12px 12px 0 0;padding:24px 28px;text-align:center">
    <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700">&#127820; FinBananas</h1>
    <p style="margin:6px 0 0;color:#93c5fd;font-size:14px">${frequency === 'biweekly' ? 'Bi-Weekly' : 'Monthly'} Financial Summary &mdash; ${currentMonth}</p>
  </div>

  <div style="background:#ffffff;padding:28px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px">

    <p style="margin:0 0 20px;font-size:14px;color:#6b7280">Here's a snapshot of your finances for <strong>${currentMonth}</strong>:</p>

    <div style="background:#f0fdf4;border-radius:10px;padding:16px 20px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center">
      <div>
        <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px">Net Worth</div>
        <div style="font-size:22px;font-weight:700;color:${netWorthColor}">${fmt(netWorth)}</div>
      </div>
      <div style="font-size:28px">&#128176;</div>
    </div>

    <div style="background:#f0fdf4;border-radius:10px;padding:16px 20px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center">
      <div>
        <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px">Total Income (All-Time)</div>
        <div style="font-size:22px;font-weight:700;color:#059669">${fmt(totalIncome)}</div>
      </div>
      <div style="font-size:28px">&#128200;</div>
    </div>

    <div style="background:#fef2f2;border-radius:10px;padding:16px 20px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center">
      <div>
        <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px">Total Expenses (All-Time)</div>
        <div style="font-size:22px;font-weight:700;color:#dc2626">${fmt(totalExpenses)}</div>
      </div>
      <div style="font-size:28px">&#128201;</div>
    </div>

    <div style="background:#eff6ff;border-radius:10px;padding:16px 20px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:center">
      <div>
        <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px">Savings Rate (All-Time)</div>
        <div style="font-size:22px;font-weight:700;color:${savingsColor}">${savingsRate}%</div>
      </div>
      <div style="font-size:28px">&#127381;</div>
    </div>

    <p style="margin:0 0 20px;font-size:14px;color:#374151;line-height:1.6">Log in to review your full dashboard, update transactions, or make any changes needed.</p>
    <div style="text-align:center">
      <a href="https://www.finbananas.com" style="display:inline-block;background:#1e3a5f;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-size:15px;font-weight:600">View My Dashboard &#8594;</a>
    </div>

  </div>

  <p style="text-align:center;font-size:11px;color:#9ca3af;margin:16px 0 0">You're receiving this because you enabled newsletters in FinBananas Settings.<br>Turn it off anytime under Settings &#8594; Newsletter.</p>
  <p style="text-align:center;font-size:11px;color:#d1d5db;margin:4px 0 0">&copy; ${now.getFullYear()} FinBananas.com</p>

</div>
</body>
</html>`;

            await base44.asServiceRole.integrations.Core.SendEmail({
                to: userEmail,
                subject,
                body
            });

            sent++;
        }

        if (debugMode) {
            return Response.json({ debug: debugInfo });
        }

        return Response.json({ message: `Newsletter sent to ${sent} user(s)`, sent });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});