import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // Determine which frequency to send for (passed via args from automation)
        const payload = await req.json().catch(() => ({}));
        const frequency = payload.frequency || 'monthly'; // 'biweekly' or 'monthly'

        // Get all user settings and filter in code
        const allSettingsRaw = await base44.asServiceRole.entities.UserSettings.list('-updated_date', 1000);
        const allSettings = allSettingsRaw.filter(s => s.newsletter_enabled === true && s.newsletter_frequency === frequency);

        if (!allSettings || allSettings.length === 0) {
            return Response.json({ message: 'No subscribers for this frequency', sent: 0, debug_total: allSettingsRaw.length });
        }

        const now = new Date();
        const currentMonth = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        const todayStr = now.toISOString().split('T')[0];

        let sent = 0;

        for (const setting of allSettings) {
            const userEmail = setting.created_by;
            const currency = setting.base_currency || 'SGD';

            const [transactions, assets, liabilities] = await Promise.all([
                base44.asServiceRole.entities.Transaction.filter({ created_by: userEmail }),
                base44.asServiceRole.entities.Asset.filter({ created_by: userEmail }),
                base44.asServiceRole.entities.Liability.filter({ created_by: userEmail })
            ]);

            // Monthly transactions
            const monthlyTransactions = transactions.filter(t => t.date >= startOfMonth && t.date <= todayStr);
            const monthlyIncome = monthlyTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + (t.amount || 0), 0);
            const monthlyExpenses = monthlyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.amount || 0), 0);
            const monthlySavings = monthlyIncome - monthlyExpenses;
            const savingsRate = monthlyIncome > 0 ? ((monthlySavings / monthlyIncome) * 100).toFixed(1) : 0;

            // Expense breakdown by category
            const expenseByCategory = {};
            monthlyTransactions.filter(t => t.type === 'expense').forEach(t => {
                const cat = t.category || 'other_expense';
                expenseByCategory[cat] = (expenseByCategory[cat] || 0) + (t.amount || 0);
            });
            const sortedExpenses = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]);

            // Net worth
            const totalAssets = assets.reduce((sum, a) => sum + (a.value || 0), 0);
            const totalLiabilities = liabilities.reduce((sum, l) => sum + (l.balance || 0), 0);
            const netWorth = totalAssets - totalLiabilities;

            // Net worth projection (5% avg annual growth on assets, liabilities constant)
            const avgGrowthRate = 0.05;
            const project = (years) => (totalAssets * Math.pow(1 + avgGrowthRate, years)) - totalLiabilities;

            const fmt = (n) => `${currency} ${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

            const categoryLabel = (cat) => cat.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

            const COLORS = ['#1d4ed8','#059669','#d97706','#dc2626','#7c3aed','#0891b2','#be185d','#65a30d'];

            const maxExpense = sortedExpenses.length > 0 ? sortedExpenses[0][1] : 1;

            // Build expense breakdown rows
            const expenseRows = sortedExpenses.length > 0
                ? sortedExpenses.map(([cat, amt], i) => {
                    const pct = Math.round((amt / maxExpense) * 100);
                    const color = COLORS[i % COLORS.length];
                    return `
                    <tr>
                        <td style="padding:4px 8px 4px 0;font-size:13px;color:#374151;white-space:nowrap;width:130px">${categoryLabel(cat)}</td>
                        <td style="padding:4px 0;width:100%">
                            <div style="background:#f3f4f6;border-radius:4px;overflow:hidden;height:16px">
                                <div style="background:${color};width:${pct}%;height:16px;border-radius:4px"></div>
                            </div>
                        </td>
                        <td style="padding:4px 0 4px 8px;font-size:13px;color:#111827;white-space:nowrap;text-align:right">${fmt(amt)}</td>
                    </tr>`;
                }).join('')
                : `<tr><td colspan="3" style="color:#6b7280;font-size:13px;padding:8px 0">No expenses recorded this month.</td></tr>`;

            // Asset breakdown rows
            const assetRows = assets.length > 0
                ? assets.slice(0, 5).map((a, i) => {
                    const pct = totalAssets > 0 ? Math.round((a.value / totalAssets) * 100) : 0;
                    const color = COLORS[i % COLORS.length];
                    return `
                    <tr>
                        <td style="padding:4px 8px 4px 0;font-size:13px;color:#374151;white-space:nowrap;width:130px">${a.name}</td>
                        <td style="padding:4px 0;width:100%">
                            <div style="background:#f3f4f6;border-radius:4px;overflow:hidden;height:16px">
                                <div style="background:${color};width:${pct}%;height:16px;border-radius:4px"></div>
                            </div>
                        </td>
                        <td style="padding:4px 0 4px 8px;font-size:13px;color:#111827;white-space:nowrap;text-align:right">${fmt(a.value)}</td>
                    </tr>`;
                }).join('')
                : `<tr><td colspan="3" style="color:#6b7280;font-size:13px;padding:8px 0">No assets recorded yet.</td></tr>`;

            const netWorthColor = netWorth >= 0 ? '#059669' : '#dc2626';

            // Projection rows
            const projectionRows = [1, 3, 5].map(y => {
                const val = project(y);
                const color = val >= 0 ? '#059669' : '#dc2626';
                return `<tr>
                    <td style="padding:8px 16px 8px 0;font-size:13px;color:#374151">In ${y} year${y > 1 ? 's' : ''}</td>
                    <td style="padding:8px 0;font-size:14px;font-weight:600;color:${color};text-align:right">${fmt(val)}</td>
                </tr>`;
            }).join('');

            const subject = frequency === 'biweekly'
                ? `FinBananas Bi-Weekly Summary – ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                : `FinBananas Monthly Summary – ${currentMonth}`;

            const body = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:Arial,sans-serif">
<div style="max-width:600px;margin:0 auto;padding:24px 16px">

  <!-- Header -->
  <div style="background:#1e3a5f;border-radius:12px 12px 0 0;padding:24px 28px;text-align:center">
    <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700">🍌 FinBananas</h1>
    <p style="margin:6px 0 0;color:#93c5fd;font-size:14px">${frequency === 'biweekly' ? 'Bi-Weekly' : 'Monthly'} Financial Summary &mdash; ${currentMonth}</p>
  </div>

  <div style="background:#ffffff;padding:28px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px">

    <!-- 1. Expense Breakdown -->
    <h2 style="margin:0 0 6px;font-size:16px;color:#111827">📊 Expense Breakdown</h2>
    <p style="margin:0 0 16px;font-size:13px;color:#6b7280">Your spending by category this month — see where your money is going at a glance.</p>
    <table style="width:100%;border-collapse:collapse">${expenseRows}</table>
    <div style="margin-top:12px;padding:10px 14px;background:#f0fdf4;border-radius:8px;display:flex;justify-content:space-between">
      <span style="font-size:13px;color:#374151">Total Income</span><span style="font-size:13px;font-weight:600;color:#059669">${fmt(monthlyIncome)}</span>
    </div>
    <div style="margin-top:6px;padding:10px 14px;background:#fef2f2;border-radius:8px;display:flex;justify-content:space-between">
      <span style="font-size:13px;color:#374151">Total Expenses</span><span style="font-size:13px;font-weight:600;color:#dc2626">${fmt(monthlyExpenses)}</span>
    </div>
    <div style="margin-top:6px;padding:10px 14px;background:#eff6ff;border-radius:8px;display:flex;justify-content:space-between">
      <span style="font-size:13px;color:#374151">Savings Rate</span><span style="font-size:13px;font-weight:600;color:#1d4ed8">${savingsRate}%</span>
    </div>

    <hr style="border:none;border-top:1px solid #f3f4f6;margin:24px 0">

    <!-- 2. Net Worth Chart -->
    <h2 style="margin:0 0 6px;font-size:16px;color:#111827">💰 Net Worth Snapshot</h2>
    <p style="margin:0 0 16px;font-size:13px;color:#6b7280">A breakdown of your assets versus liabilities — your overall financial position right now.</p>
    <table style="width:100%;border-collapse:collapse">${assetRows}</table>
    <div style="margin-top:12px;padding:12px 14px;background:#f9fafb;border-radius:8px">
      <table style="width:100%;border-collapse:collapse">
        <tr>
          <td style="font-size:13px;color:#374151;padding:4px 0">Total Assets</td>
          <td style="font-size:13px;font-weight:600;color:#059669;text-align:right">${fmt(totalAssets)}</td>
        </tr>
        <tr>
          <td style="font-size:13px;color:#374151;padding:4px 0">Total Liabilities</td>
          <td style="font-size:13px;font-weight:600;color:#dc2626;text-align:right">${fmt(totalLiabilities)}</td>
        </tr>
        <tr style="border-top:1px solid #e5e7eb">
          <td style="font-size:14px;font-weight:700;color:#111827;padding:8px 0 4px">Net Worth</td>
          <td style="font-size:14px;font-weight:700;color:${netWorthColor};text-align:right;padding:8px 0 4px">${fmt(netWorth)}</td>
        </tr>
      </table>
    </div>

    <hr style="border:none;border-top:1px solid #f3f4f6;margin:24px 0">

    <!-- 3. Net Worth Projection -->
    <h2 style="margin:0 0 6px;font-size:16px;color:#111827">📈 Net Worth Projection</h2>
    <p style="margin:0 0 16px;font-size:13px;color:#6b7280">Estimated future net worth assuming 5% annual asset growth — a snapshot of your financial trajectory.</p>
    <div style="background:#f9fafb;border-radius:8px;padding:12px 16px">
      <table style="width:100%;border-collapse:collapse">${projectionRows}</table>
    </div>
    <p style="font-size:11px;color:#9ca3af;margin:8px 0 0">* Projection assumes 5% average annual asset growth. For illustration purposes only.</p>

    <hr style="border:none;border-top:1px solid #f3f4f6;margin:24px 0">

    <!-- 4. CTA -->
    <h2 style="margin:0 0 8px;font-size:16px;color:#111827">✅ Any Changes to Make?</h2>
    <p style="margin:0 0 20px;font-size:14px;color:#374151;line-height:1.6">Your finances evolve — make sure your records reflect reality. Log in to update transactions, assets, liabilities, or goals and keep your financial picture accurate.</p>
    <div style="text-align:center">
      <a href="https://www.finbananas.com" style="display:inline-block;background:#1e3a5f;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-size:15px;font-weight:600">Log In to FinBananas →</a>
    </div>

  </div>

  <!-- Footer -->
  <p style="text-align:center;font-size:11px;color:#9ca3af;margin:16px 0 0">You're receiving this because you enabled newsletters in FinBananas Settings. <br>Turn it off anytime under Settings → Newsletter.</p>
  <p style="text-align:center;font-size:11px;color:#d1d5db;margin:4px 0 0">© ${now.getFullYear()} FinBananas.com</p>

</div>
</body>
</html>
            `.trim();

            await base44.asServiceRole.integrations.Core.SendEmail({
                to: userEmail,
                subject,
                body
            });

            sent++;
        }

        return Response.json({ message: `Newsletter sent to ${sent} user(s)`, sent });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});