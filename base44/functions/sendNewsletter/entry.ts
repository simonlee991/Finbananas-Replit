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

        if (!allSettings || allSettings.length === 0) {
            return Response.json({ message: 'No subscribers for this frequency', sent: 0 });
        }

        const now = new Date();
        const currentMonth = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        const todayStr = now.toISOString().split('T')[0];

        let sent = 0;

        for (const setting of allSettings) {
            const userEmail = setting.created_by;
            const currency = setting.base_currency || 'SGD';

            // Fetch user's financial data
            const [transactions, assets, liabilities] = await Promise.all([
                base44.asServiceRole.entities.Transaction.filter({ created_by: userEmail }),
                base44.asServiceRole.entities.Asset.filter({ created_by: userEmail }),
                base44.asServiceRole.entities.Liability.filter({ created_by: userEmail })
            ]);

            // Filter transactions for current month
            const monthlyTransactions = transactions.filter(t => t.date >= startOfMonth && t.date <= todayStr);
            const monthlyIncome = monthlyTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + (t.amount || 0), 0);
            const monthlyExpenses = monthlyTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + (t.amount || 0), 0);
            const monthlySavings = monthlyIncome - monthlyExpenses;
            const savingsRate = monthlyIncome > 0 ? ((monthlySavings / monthlyIncome) * 100).toFixed(1) : 0;

            // Net worth
            const totalAssets = assets.reduce((sum, a) => sum + (a.value || 0), 0);
            const totalLiabilities = liabilities.reduce((sum, l) => sum + (l.balance || 0), 0);
            const netWorth = totalAssets - totalLiabilities;

            const fmt = (n) => `${currency} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

            const subject = frequency === 'biweekly'
                ? `FinBananas Bi-Weekly Summary – ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                : `FinBananas Monthly Summary – ${currentMonth}`;

            const body = `
Hi there,

Here's your ${frequency === 'biweekly' ? 'bi-weekly' : 'monthly'} financial snapshot from FinBananas for ${currentMonth}:

📊 MONTHLY OVERVIEW
• Income this month:   ${fmt(monthlyIncome)}
• Expenses this month: ${fmt(monthlyExpenses)}
• Net savings:         ${fmt(monthlySavings)} (${savingsRate}% savings rate)

💰 NET WORTH
• Total Assets:      ${fmt(totalAssets)}
• Total Liabilities: ${fmt(totalLiabilities)}
• Net Worth:         ${fmt(netWorth)}

${monthlyTransactions.length === 0 ? "⚠️ No transactions recorded this month yet. Don't forget to log your income and expenses!\n" : `📝 You recorded ${monthlyTransactions.length} transaction(s) this month.\n`}

🔔 REMINDER
Log in to FinBananas to review your finances, update your records, and stay on track with your financial goals:
👉 https://www.finbananas.com

---
You're receiving this email because you enabled newsletters in your FinBananas Settings. You can turn this off anytime under Settings → Newsletter.

© ${now.getFullYear()} FinBananas.com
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