import React, { useEffect, useState, useMemo, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import PullToRefresh from "@/components/mobile/PullToRefresh";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ExpenseBreakdown from "@/components/dashboard/ExpenseBreakdown";
import AssetLiabilityChart from "@/components/dashboard/AssetLiabilityChart";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { getExchangeRates, formatCurrency, usingFallbackRates } from "@/components/utils/CurrencyConverter";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { useLanguage } from "@/lib/LanguageContext";
import AnimatedNumber from "@/components/utils/AnimatedNumber";

export default function Dashboard() {
    const queryClient = useQueryClient();
    const { t } = useLanguage();
    const { baseCurrency, isLoading: currencyLoading } = useBaseCurrency();
    const [showAssetsDialog, setShowAssetsDialog] = useState(false);
    const [showLiabilitiesDialog, setShowLiabilitiesDialog] = useState(false);

    useEffect(() => {
        document.title = "Dashboard - FinBananas | Personal Finance Management";
    }, []);

    const handleRefresh = useCallback(async () => {
        await queryClient.invalidateQueries();
    }, [queryClient]);
    const [convertedData, setConvertedData] = useState({
        monthlyIncome: 0,
        monthlyExpenses: 0,
        lastMonthExpenses: 0,
        totalAssets: 0,
        totalLiabilities: 0,
        expenseByCategory: {},
        baseEquivalents: {}
    });
    const [isConverting, setIsConverting] = useState(false);
    const [showFallbackWarning, setShowFallbackWarning] = useState(false);

    const { data: currentUser } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    const { data: transactions = [], isLoading: loadingTx } = useQuery({
        queryKey: ['transactions', currentUser?.email],
        queryFn: () => base44.entities.Transaction.filter({ created_by: currentUser.email }, '-date', 500),
        enabled: !!currentUser?.email,
        staleTime: 2 * 60 * 1000
    });

    const { data: assets = [], isLoading: loadingAssets } = useQuery({
        queryKey: ['assets', currentUser?.email],
        queryFn: () => base44.entities.Asset.filter({ created_by: currentUser.email }),
        enabled: !!currentUser?.email,
        staleTime: 2 * 60 * 1000
    });

    const { data: liabilities = [], isLoading: loadingLiab } = useQuery({
        queryKey: ['liabilities', currentUser?.email],
        queryFn: () => base44.entities.Liability.filter({ created_by: currentUser.email }),
        enabled: !!currentUser?.email,
        staleTime: 2 * 60 * 1000
    });

    // My Stocks: fetch holdings + live quotes
    const { data: holdings = [] } = useQuery({
        queryKey: ["stockHoldings"],
        queryFn: () => base44.entities.StockHolding.list(),
        enabled: !!currentUser?.email,
        staleTime: 60 * 1000,
    });

    const [stockQuotes, setStockQuotes] = useState({});
    const [fxRates, setFxRates] = useState(null);

    useEffect(() => {
        getExchangeRates().then(setFxRates).catch(() => {});
    }, []);

    useEffect(() => {
        if (!holdings.length) return;
        base44.functions.invoke("getMarketData", {
            action: "quote",
            symbols: holdings.map(h => h.symbol),
        }).then(res => {
            const map = {};
            (res.data?.quotes || []).forEach(q => { map[q.symbol] = q; });
            setStockQuotes(map);
        }).catch(() => {});
    }, [holdings.map(h => h.symbol).join(",")]);

    const totalStocksValue = useMemo(() => {
        if (!fxRates || !baseCurrency) return 0;
        return holdings.reduce((sum, h) => {
            const q = stockQuotes[h.symbol];
            if (!q) return sum;
            const fromCurrency = q.currency || h.currency || "USD";
            if (fromCurrency === baseCurrency) return sum + q.regularMarketPrice * h.quantity;
            return sum + (q.regularMarketPrice * h.quantity / (fxRates[fromCurrency] || 1)) * (fxRates[baseCurrency] || 1);
        }, 0);
    }, [holdings, stockQuotes, fxRates, baseCurrency]);

    const isLoading = loadingTx || loadingAssets || loadingLiab || currencyLoading;
    // Only show skeletons if user is logged in and data is still loading
    const showSkeletons = !!currentUser && (isLoading || (isConverting && convertedData.totalAssets === 0 && convertedData.monthlyIncome === 0));

    // Calculate metrics - memoized
    const { now, currentMonthStart, currentMonthEnd, lastMonthStart, lastMonthEnd, currentMonthTx, lastMonthTx } = useMemo(() => {
        const now = new Date();
        const currentMonthStart = startOfMonth(now);
        const currentMonthEnd = endOfMonth(now);
        const lastMonthStart = startOfMonth(subMonths(now, 1));
        const lastMonthEnd = endOfMonth(subMonths(now, 1));

        const currentMonthTx = transactions.filter(tx => {
            const date = new Date(tx.date);
            return date >= currentMonthStart && date <= currentMonthEnd;
        });

        const lastMonthTx = transactions.filter(tx => {
            const date = new Date(tx.date);
            return date >= lastMonthStart && date <= lastMonthEnd;
        });

        return { now, currentMonthStart, currentMonthEnd, lastMonthStart, lastMonthEnd, currentMonthTx, lastMonthTx };
    }, [transactions]);

    // Convert all amounts to base currency
    useEffect(() => {
        async function convertAllToBaseCurrency() {
            if (isLoading || !baseCurrency) return;
            setIsConverting(true);

            try {
                // Fetch exchange rates ONCE, then do all conversions synchronously
                const rates = await getExchangeRates();
                const toBase = (amount, fromCurrency) => {
                    if (!amount || fromCurrency === baseCurrency) return amount || 0;
                    const inUSD = amount / (rates[fromCurrency] || 1);
                    return inUSD * (rates[baseCurrency] || 1);
                };

                const allTxConverted = transactions.map(tx => ({
                    ...tx,
                    amountBase: toBase(tx.amount, tx.currency || baseCurrency)
                }));

                const lastMonthTxConverted = allTxConverted.filter(tx => {
                    const date = new Date(tx.date);
                    return date >= lastMonthStart && date <= lastMonthEnd;
                });

                const assetsConverted = assets.map(asset => ({
                    ...asset,
                    valueBase: toBase(asset.value, asset.currency || baseCurrency)
                }));

                const liabilitiesConverted = liabilities.map(liability => ({
                    ...liability,
                    balanceBase: toBase(liability.balance, liability.currency || baseCurrency)
                }));

                // Calculate metrics in base currency (all-time totals, matching Transactions page)
                const monthlyIncome = allTxConverted
                    .filter(tx => tx.type === "income")
                    .reduce((sum, tx) => sum + tx.amountBase, 0);

                const monthlyExpenses = allTxConverted
                    .filter(tx => tx.type === "expense")
                    .reduce((sum, tx) => sum + tx.amountBase, 0);

                const lastMonthExpenses = lastMonthTxConverted
                    .filter(tx => tx.type === "expense")
                    .reduce((sum, tx) => sum + tx.amountBase, 0);

                const assetsBaseTotal = assetsConverted.reduce((sum, a) => sum + (a.valueBase || 0), 0);
                const totalAssets = assetsBaseTotal + totalStocksValue;
                const totalLiabilities = liabilitiesConverted.reduce((sum, l) => sum + (l.balanceBase || 0), 0);

                // Build per-item base equivalents for AssetLiabilityChart
                const baseEquivalents = {};
                assetsConverted.forEach(a => { baseEquivalents[`asset_${a.id}`] = a.valueBase || 0; });
                liabilitiesConverted.forEach(l => { baseEquivalents[`liability_${l.id}`] = l.balanceBase || 0; });
                if (totalStocksValue > 0) {
                    baseEquivalents[`asset___my_stocks__`] = totalStocksValue;
                }

                // Expense breakdown in base currency
                const expenseByCategory = allTxConverted
                    .filter(tx => tx.type === "expense")
                    .reduce((acc, tx) => {
                        acc[tx.category] = (acc[tx.category] || 0) + tx.amountBase;
                        return acc;
                    }, {});

                setConvertedData({
                    monthlyIncome,
                    monthlyExpenses,
                    lastMonthExpenses,
                    totalAssets,
                    totalLiabilities,
                    expenseByCategory,
                    baseEquivalents
                });
            } catch (error) {
                console.error("Error converting currencies:", error);
            } finally {
                setIsConverting(false);
                setShowFallbackWarning(usingFallbackRates);
            }
        }

        convertAllToBaseCurrency();
    }, [transactions, currentMonthStart, currentMonthEnd, lastMonthStart, lastMonthEnd, assets, liabilities, isLoading, baseCurrency, totalStocksValue]);

    const { monthlyIncome, monthlyExpenses, lastMonthExpenses, totalAssets, totalLiabilities, expenseByCategory, baseEquivalents } = convertedData;

    // Memoize computed values
    const { expenseChange, netWorth, savingsRate, expenseBreakdownData, projectionData } = useMemo(() => {
        const expenseChange = lastMonthExpenses > 0 
            ? ((monthlyExpenses - lastMonthExpenses) / lastMonthExpenses * 100).toFixed(1)
            : 0;

        const netWorth = totalAssets - totalLiabilities;

        const savingsRate = monthlyIncome > 0 
            ? ((monthlyIncome - monthlyExpenses) / monthlyIncome * 100)
            : 0;

        // Expense breakdown
        const expenseBreakdownData = Object.entries(expenseByCategory)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

        // Net worth projection (15 years)
        const avgGrowthRate = 0.07;
        const monthlySavings = monthlyIncome - monthlyExpenses;
        const projectionData = [];
        let projectedNetWorth = netWorth;
        
        for (let year = 0; year <= 15; year++) {
            projectionData.push({
                year: format(new Date(now.getFullYear() + year, 0, 1), "yyyy"),
                value: Math.round(projectedNetWorth)
            });
            projectedNetWorth = projectedNetWorth * (1 + avgGrowthRate) + (monthlySavings * 12);
        }

        return { expenseChange, netWorth, savingsRate, expenseBreakdownData, projectionData };
    }, [monthlyIncome, monthlyExpenses, lastMonthExpenses, totalAssets, totalLiabilities, expenseByCategory, now]);



    return (
        <PullToRefresh onRefresh={handleRefresh}>
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 flex items-start justify-between"
                >
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{t('dashboard_title')}</h1>
                        <p className="text-slate-500 mt-1">
                            {t('dashboard_subtitle')} {format(now, "d MMMM yyyy")}
                        </p>
                    </div>
                </motion.div>

                {showSkeletons ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {[1, 2, 3, 4].map(i => (
                            <Skeleton key={i} className="h-36 rounded-2xl" />
                        ))}
                    </div>
                ) : (
                    <>
                        <h2 className="text-lg font-semibold text-slate-700 mb-3">{t('dashboard_cashflow')}</h2>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
                        >
                            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                                <p className="text-sm text-emerald-600 font-medium">{t('dashboard_income')} ({baseCurrency})</p>
                                <p className="text-2xl font-bold text-emerald-700"><AnimatedNumber value={Math.round(monthlyIncome)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} /></p>
                            </div>
                            <div className="bg-rose-50 border border-rose-100 rounded-xl p-4">
                                <p className="text-sm text-rose-600 font-medium">{t('dashboard_expenses')} ({baseCurrency})</p>
                                <p className="text-2xl font-bold text-rose-700"><AnimatedNumber value={Math.round(monthlyExpenses)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} /></p>
                            </div>
                            <div className={`border rounded-xl p-4 ${savingsRate >= 0 ? "bg-blue-50 border-blue-100" : "bg-amber-50 border-amber-100"}`}>
                                <p className={`text-sm font-medium ${savingsRate >= 0 ? "text-blue-600" : "text-amber-600"}`}>{t('dashboard_disposable')} ({baseCurrency})</p>
                                <p className={`text-2xl font-bold ${savingsRate >= 0 ? "text-blue-700" : "text-amber-700"}`}><AnimatedNumber value={Math.round(monthlyIncome - monthlyExpenses)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} /></p>
                                <p className={`text-xs mt-1 ${savingsRate >= 0 ? "text-blue-500" : "text-amber-500"}`}>{savingsRate.toFixed(1)}% {t('dashboard_savings_rate')}</p>
                            </div>
                        </motion.div>

                        {showFallbackWarning && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
                        <p className="text-orange-800 text-sm">
                            {t('dashboard_fallback_warning')}
                        </p>
                    </motion.div>
                )}

                        <div className="mb-6">
                            <ExpenseBreakdown data={expenseBreakdownData} baseCurrency={baseCurrency} />
                        </div>

                        <h2 className="text-lg font-semibold text-slate-700 mb-3">{t('dashboard_networth_summary')}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6"
                            >
                                <h2 className="font-semibold text-emerald-700 mb-4">{t('dashboard_total_assets')} ({baseCurrency})</h2>
                                <p className="text-3xl font-bold text-emerald-700 mb-4">
                                    <AnimatedNumber value={Math.round(totalAssets)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} />
                                </p>
                                <div className="space-y-2">
                                    {[...assets, ...(totalStocksValue > 0 ? [{ id: "__my_stocks__", name: "My Stocks", currency: baseCurrency }] : [])].slice(0, 3).map(asset => (
                                        <div key={asset.id} className="flex justify-between text-sm">
                                            <span className="text-slate-600">{asset.name}</span>
                                            <span className="font-medium text-slate-500">{asset.currency || "SGD"}</span>
                                        </div>
                                    ))}
                                    {(assets.length + (totalStocksValue > 0 ? 1 : 0)) > 3 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setShowAssetsDialog(true)}
                                            className="w-full mt-2 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                        >
                                            {t('dashboard_show_all_assets')} {assets.length + (totalStocksValue > 0 ? 1 : 0)} {t('dashboard_assets_label')}
                                        </Button>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="bg-rose-50 border border-rose-100 rounded-2xl p-6"
                            >
                                <h2 className="font-semibold text-rose-700 mb-4">{t('dashboard_total_liabilities')} ({baseCurrency})</h2>
                                <p className="text-3xl font-bold text-rose-700 mb-4">
                                    <AnimatedNumber value={Math.round(totalLiabilities)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} />
                                </p>
                                <div className="space-y-2">
                                    {liabilities.slice(0, 3).map(liability => (
                                        <div key={liability.id} className="flex justify-between text-sm">
                                            <span className="text-slate-600">{liability.name}</span>
                                            <span className="font-medium text-slate-500">{liability.currency || "SGD"}</span>
                                        </div>
                                    ))}
                                    {liabilities.length > 3 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setShowLiabilitiesDialog(true)}
                                            className="w-full mt-2 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                                        >
                                            {t('dashboard_show_all_liabilities')} {liabilities.length} {t('dashboard_liabilities_label')}
                                        </Button>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 }}
                                className={`rounded-2xl p-6 border ${netWorth >= 0 ? "bg-blue-50 border-blue-100" : "bg-amber-50 border-amber-100"}`}
                            >
                                <h2 className={`font-semibold mb-4 ${netWorth >= 0 ? "text-blue-700" : "text-amber-700"}`}>{t('dashboard_net_worth')} ({baseCurrency})</h2>
                                <p className={`text-3xl font-bold mb-4 ${netWorth >= 0 ? "text-blue-700" : "text-amber-700"}`}>
                                    <AnimatedNumber value={Math.round(netWorth)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} />
                                </p>
                                <p className={`text-sm ${netWorth >= 0 ? "text-blue-500" : "text-amber-500"}`}>
                                    {netWorth >= 0 ? t('dashboard_assets_exceed') : t('dashboard_focus_liabilities')}
                                </p>
                            </motion.div>
                        </div>

                        {/* Net Worth Composition */}
                        <AssetLiabilityChart
                            totalAssets={totalAssets}
                            totalLiabilities={totalLiabilities}
                            formatCurrency={(value) => formatCurrency(value, baseCurrency)}
                            assets={[...assets, ...(totalStocksValue > 0 ? [{ id: "__my_stocks__", name: "My Stocks", type: "investments", currency: baseCurrency }] : [])]}
                            liabilities={liabilities}
                            baseEquivalents={baseEquivalents}
                        />
                    </>
                )}
            </div>
            </div>

            {/* Assets Dialog */}
            <Dialog open={showAssetsDialog} onOpenChange={setShowAssetsDialog}>
                <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{t('dashboard_all_assets')}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 mt-4">
                        {[...assets, ...(totalStocksValue > 0 ? [{ id: "__my_stocks__", name: "My Stocks", type: "investments", value: totalStocksValue, currency: baseCurrency }] : [])].map(asset => (
                            <div key={asset.id} className="flex justify-between items-start p-3 bg-slate-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-slate-900">{asset.name}</p>
                                    <p className="text-xs text-slate-500 capitalize">{asset.type?.replace('_', ' ')}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-emerald-600">
                                        {formatCurrency(asset.id === "__my_stocks__" ? totalStocksValue : asset.value, asset.currency || "SGD")}
                                    </p>
                                    <p className="text-xs text-slate-500">{asset.currency || "SGD"}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Liabilities Dialog */}
            <Dialog open={showLiabilitiesDialog} onOpenChange={setShowLiabilitiesDialog}>
                <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{t('dashboard_all_liabilities')}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 mt-4">
                        {liabilities.map(liability => (
                            <div key={liability.id} className="flex justify-between items-start p-3 bg-slate-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-slate-900">{liability.name}</p>
                                    <p className="text-xs text-slate-500 capitalize">{liability.type?.replace('_', ' ')}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-amber-600">
                                        {formatCurrency(liability.balance, liability.currency || "SGD")}
                                    </p>
                                    <p className="text-xs text-slate-500">{liability.currency || "SGD"}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </PullToRefresh>
    );
}