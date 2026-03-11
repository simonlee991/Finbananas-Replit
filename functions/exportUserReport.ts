import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // Fetch all users
        const users = await base44.asServiceRole.entities.User.list();

        // Fetch all financial data for all users
        const [allTransactions, allAssets, allLiabilities] = await Promise.all([
            base44.asServiceRole.entities.Transaction.list(),
            base44.asServiceRole.entities.Asset.list(),
            base44.asServiceRole.entities.Liability.list(),
        ]);

        // Build lookup maps for O(1) access
        const transactionsByUser = new Map();
        const assetsByUser = new Map();
        const liabilitiesByUser = new Map();

        allTransactions.forEach(t => {
            if (!transactionsByUser.has(t.created_by)) transactionsByUser.set(t.created_by, []);
            transactionsByUser.get(t.created_by).push(t);
        });

        allAssets.forEach(a => {
            if (!assetsByUser.has(a.created_by)) assetsByUser.set(a.created_by, []);
            assetsByUser.get(a.created_by).push(a);
        });

        allLiabilities.forEach(l => {
            if (!liabilitiesByUser.has(l.created_by)) liabilitiesByUser.set(l.created_by, []);
            liabilitiesByUser.get(l.created_by).push(l);
        });

        const rows = users.map(u => {
            const email = u.email;
            const userTransactions = transactionsByUser.get(email) || [];
            const userAssets = assetsByUser.get(email) || [];
            const userLiabilities = liabilitiesByUser.get(email) || [];

            let totalIncome = 0;
            let totalExpenses = 0;
            userTransactions.forEach(t => {
                if (t.type === 'income') totalIncome += (t.amount || 0);
                else if (t.type === 'expense') totalExpenses += (t.amount || 0);
            });

            const totalAssets = userAssets.reduce((sum, a) => sum + (a.value || 0), 0);
            const totalLiabilities = userLiabilities.reduce((sum, l) => sum + (l.balance || 0), 0);
            const netWorth = totalAssets - totalLiabilities;
            const amountSaved = totalIncome - totalExpenses;
            const savingsRate = totalIncome > 0 ? ((amountSaved / totalIncome) * 100).toFixed(2) : '0.00';

            return {
                email: email || '',
                display_name: u.display_name || '',
                date_of_birth: u.date_of_birth || '',
                net_worth: netWorth.toFixed(2),
                total_income: totalIncome.toFixed(2),
                total_expenses: totalExpenses.toFixed(2),
                savings_rate_pct: savingsRate,
                amount_saved: amountSaved.toFixed(2),
            };
        });

        // Build CSV
        const headers = [
            'Email',
            'Display Name',
            'Date of Birth',
            'Net Worth',
            'Total Income',
            'Total Expenses',
            'Savings Rate (%)',
            'Amount Saved'
        ];

        const escape = (val) => {
            const str = String(val);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        const csvLines = [
            headers.join(','),
            ...rows.map(r => [
                escape(r.email),
                escape(r.display_name),
                escape(r.date_of_birth),
                escape(r.net_worth),
                escape(r.total_income),
                escape(r.total_expenses),
                escape(r.savings_rate_pct),
                escape(r.amount_saved),
            ].join(','))
        ];

        const csv = csvLines.join('\n');

        return new Response(csv, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename=user-report-${new Date().toISOString().split('T')[0]}.csv`
            }
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});