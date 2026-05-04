import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import AssetLiabilityForm from "@/components/assets/AssetLiabilityForm";
import AssetLiabilityCard from "@/components/assets/AssetLiabilityCard";
import NetWorthChart from "@/components/dashboard/NetWorthChart";
import { format } from "date-fns";
import { getExchangeRates, formatCurrency } from "@/components/utils/CurrencyConverter";
import AnimatedNumber from "@/components/utils/AnimatedNumber";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { useLanguage } from "@/lib/LanguageContext";
import LoginPromptDialog from "@/components/ui/LoginPromptDialog";

// Virtual asset ID for My Stocks
const MY_STOCKS_VIRTUAL_ID = "__my_stocks__";

export default function NetWorth() {
    const { baseCurrency } = useBaseCurrency();
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState("assets");
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const modalRef = useRef(null);

    useEffect(() => {
        document.title = "Net Worth - FinBananas | Assets & Liabilities Tracker";
    }, []);

    useEffect(() => {
        if (showForm && modalRef.current) {
            modalRef.current.scrollTop = 0;
            // On mobile, scroll the modal into view
            if (window.innerWidth < 768) {
                setTimeout(() => {
                    modalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 0);
            }
        }
    }, [showForm]);
    const [baseEquivalents, setBaseEquivalents] = useState({});
    const [totalsBase, setTotalsBase] = useState({ assets: 0, liabilities: 0 });
    const [totalsReady, setTotalsReady] = useState(false);

    const queryClient = useQueryClient();

    const { data: currentUser } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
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

    const { data: transactions = [] } = useQuery({
        queryKey: ['transactions', currentUser?.email],
        queryFn: () => base44.entities.Transaction.filter({ created_by: currentUser.email }, '-date', 500),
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

    const convertToBase = (amount, fromCurrency) => {
        if (!fxRates || !fromCurrency || !baseCurrency || fromCurrency === baseCurrency) return amount || 0;
        return (amount / (fxRates[fromCurrency] || 1)) * (fxRates[baseCurrency] || 1);
    };

    const totalStocksValue = holdings.reduce((sum, h) => {
        const q = stockQuotes[h.symbol];
        if (!q) return sum;
        return sum + convertToBase(q.regularMarketPrice * h.quantity, q.currency || h.currency || "USD");
    }, 0);

    // Virtual "My Stocks" asset card (only if there's a positive value)
    const myStocksAsset = totalStocksValue > 0 ? {
        id: MY_STOCKS_VIRTUAL_ID,
        name: "My Stocks",
        type: "investments",
        value: totalStocksValue,
        currency: baseCurrency,
        notes: `${holdings.length} holding${holdings.length !== 1 ? "s" : ""} — live market value`,
        _isVirtual: true,
    } : null;

    const isLoading = loadingAssets || loadingLiab;

    // Convert to base currency
    useEffect(() => {
        async function convertToBaseCurrencyAll() {
            if (!baseCurrency) return;
            if (!currentUser) {
                setTotalsBase({ assets: 0, liabilities: 0 });
                setBaseEquivalents({});
                setTotalsReady(true);
                return;
            }
            if (isLoading) return;

            // Fetch rates once, then convert synchronously
            const rates = await getExchangeRates();
            const toBase = (amount, fromCurrency) => {
                if (!amount || fromCurrency === baseCurrency) return amount || 0;
                return (amount / (rates[fromCurrency] || 1)) * (rates[baseCurrency] || 1);
            };

            const equivalents = {};
            let assetsBase = 0;
            let liabilitiesBase = 0;

            assets.forEach(asset => {
                const baseValue = toBase(asset.value, asset.currency || baseCurrency);
                equivalents[`asset_${asset.id}`] = baseValue;
                assetsBase += baseValue;
            });

            liabilities.forEach(liability => {
                const baseValue = toBase(liability.balance, liability.currency || baseCurrency);
                equivalents[`liability_${liability.id}`] = baseValue;
                liabilitiesBase += baseValue;
            });

            setBaseEquivalents(equivalents);
            setTotalsBase({ assets: assetsBase, liabilities: liabilitiesBase });
            setTotalsReady(true);
        }

        convertToBaseCurrencyAll();
    }, [assets, liabilities, isLoading, baseCurrency, currentUser]);

    // Asset mutations
    const createAsset = useMutation({
        mutationFn: (data) => base44.entities.Asset.create(data),
        onMutate: async (newData) => {
            await queryClient.cancelQueries({ queryKey: ['assets'] });
            const previous = queryClient.getQueryData(['assets']);
            queryClient.setQueryData(['assets'], old => [...(old || []), { ...newData, id: `temp_${Date.now()}` }]);
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['assets'], ctx.previous),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['assets'] }); setShowForm(false); }
    });

    const updateAsset = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Asset.update(id, data),
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: ['assets'] });
            const previous = queryClient.getQueryData(['assets']);
            queryClient.setQueryData(['assets'], old => (old || []).map(a => a.id === id ? { ...a, ...data } : a));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['assets'], ctx.previous),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['assets'] }); setShowForm(false); setEditingItem(null); }
    });

    const deleteAsset = useMutation({
        mutationFn: (id) => base44.entities.Asset.delete(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ['assets'] });
            const previous = queryClient.getQueryData(['assets']);
            queryClient.setQueryData(['assets'], old => (old || []).filter(a => a.id !== id));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['assets'], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['assets'] })
    });

    // Liability mutations
    const createLiability = useMutation({
        mutationFn: (data) => base44.entities.Liability.create(data),
        onMutate: async (newData) => {
            await queryClient.cancelQueries({ queryKey: ['liabilities'] });
            const previous = queryClient.getQueryData(['liabilities']);
            queryClient.setQueryData(['liabilities'], old => [...(old || []), { ...newData, id: `temp_${Date.now()}` }]);
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['liabilities'], ctx.previous),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['liabilities'] }); setShowForm(false); }
    });

    const updateLiability = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Liability.update(id, data),
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: ['liabilities'] });
            const previous = queryClient.getQueryData(['liabilities']);
            queryClient.setQueryData(['liabilities'], old => (old || []).map(l => l.id === id ? { ...l, ...data } : l));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['liabilities'], ctx.previous),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['liabilities'] }); setShowForm(false); setEditingItem(null); }
    });

    const deleteLiability = useMutation({
        mutationFn: (id) => base44.entities.Liability.delete(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ['liabilities'] });
            const previous = queryClient.getQueryData(['liabilities']);
            queryClient.setQueryData(['liabilities'], old => (old || []).filter(l => l.id !== id));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['liabilities'], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['liabilities'] })
    });

    const handleSubmit = (data) => {
        const mode = editingItem?._mode || (activeTab === "assets" ? "asset" : "liability");
        if (mode === "asset") {
            if (editingItem) {
                updateAsset.mutate({ id: editingItem.id, data });
            } else {
                createAsset.mutate(data);
            }
        } else {
            if (editingItem) {
                updateLiability.mutate({ id: editingItem.id, data });
            } else {
                createLiability.mutate(data);
            }
        }
    };

    const getItemMode = (item) => {
        if (activeTab === "all") return assets.some(a => a.id === item.id) ? "asset" : "liability";
        return activeTab === "assets" ? "asset" : "liability";
    };

    const handleEdit = (item) => {
        if (item._isVirtual) return;
        setEditingItem({ ...item, _mode: getItemMode(item) });
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (id === MY_STOCKS_VIRTUAL_ID) return;
        if (activeTab === "assets" || (activeTab === "all" && assets.some(a => a.id === id))) {
            deleteAsset.mutate(id);
        } else {
            deleteLiability.mutate(id);
        }
    };

    // Calculations in base currency (include virtual My Stocks)
    const totalAssets = totalsBase.assets + (myStocksAsset ? totalStocksValue : 0);
    const totalLiabilities = totalsBase.liabilities;
    const netWorth = totalAssets - totalLiabilities;

    // Calculate monthly savings for projection
    const monthlyIncome = transactions
        .filter(tx => tx.type === "income")
        .reduce((sum, tx) => sum + tx.amount, 0) / Math.max(1, new Set(transactions.map(tx => tx.date?.substring(0, 7))).size);
    
    const monthlyExpenses = transactions
        .filter(tx => tx.type === "expense")
        .reduce((sum, tx) => sum + tx.amount, 0) / Math.max(1, new Set(transactions.map(tx => tx.date?.substring(0, 7))).size);
    
    const monthlySavings = monthlyIncome - monthlyExpenses;

    // Average growth rate from assets
    const avgGrowthRate = assets.length > 0
        ? assets.reduce((sum, a) => sum + (a.expected_growth_rate || 5), 0) / assets.length / 100
        : 0.07;

    // Net worth projection
    const projectionData = [];
    let projectedNetWorth = netWorth;
    const now = new Date();
    
    for (let year = 0; year <= 15; year++) {
        projectionData.push({
            year: format(new Date(now.getFullYear() + year, 0, 1), "yyyy"),
            value: Math.round(projectedNetWorth)
        });
        projectedNetWorth = projectedNetWorth * (1 + avgGrowthRate) + (monthlySavings * 12);
    }

    // Merge virtual My Stocks into assets list for display
    const assetsWithStocks = myStocksAsset ? [...assets, myStocksAsset] : assets;
    const items = activeTab === "assets" ? assetsWithStocks : activeTab === "liabilities" ? liabilities : [...assetsWithStocks, ...liabilities];

    return (
        <>
        <LoginPromptDialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt} />
        {/* Modal Overlay */}
        <AnimatePresence>
            {showForm && (
                <>
                    <motion.div
                        key="overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-40"
                        onClick={() => { setShowForm(false); setEditingItem(null); }}
                    />
                    <div className="fixed inset-0 z-50 flex items-center justify-center"
                        style={{ paddingTop: '56px', paddingBottom: '72px' }}
                    >
                        <motion.div
                            key="modal"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className="w-full max-w-lg overflow-y-auto rounded-2xl shadow-2xl mx-4"
                            style={{ maxHeight: '100%' }}
                            ref={modalRef}
                        >
                            <AssetLiabilityForm
                                mode={editingItem?._mode || (activeTab === "liabilities" ? "liability" : activeTab === "assets" ? "asset" : "asset")}
                                initialData={editingItem}
                                onSubmit={handleSubmit}
                                onCancel={() => { setShowForm(false); setEditingItem(null); }}
                            />
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>

        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{t('networth_title')}</h1>
                        <p className="text-slate-500 mt-1">{t('networth_subtitle')}</p>
                    </div>
                </motion.div>


                {/* Net Worth Summary */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                >
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 md:p-4">
                        <p className="text-xs md:text-sm text-emerald-600 font-medium truncate">{t('networth_assets')} ({baseCurrency})</p>
                        {totalsReady ? <p className="text-base md:text-2xl font-bold text-emerald-700 truncate"><AnimatedNumber value={Math.round(totalAssets)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} /></p> : <Skeleton className="h-7 w-32 mt-1" />}
                    </div>
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 md:p-4">
                        <p className="text-xs md:text-sm text-rose-600 font-medium truncate">{t('networth_liabilities')} ({baseCurrency})</p>
                        {totalsReady ? <p className="text-base md:text-2xl font-bold text-rose-700 truncate"><AnimatedNumber value={Math.round(totalLiabilities)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} /></p> : <Skeleton className="h-7 w-32 mt-1" />}
                    </div>
                    <div className={`border rounded-xl p-3 md:p-4 ${!totalsReady || netWorth >= 0 ? "bg-blue-50 border-blue-100" : "bg-amber-50 border-amber-100"}`}>
                        <p className={`text-xs md:text-sm font-medium truncate ${!totalsReady || netWorth >= 0 ? "text-blue-600" : "text-amber-600"}`}>{t('networth_net_worth')} ({baseCurrency})</p>
                        {totalsReady ? <p className={`text-base md:text-2xl font-bold truncate ${netWorth >= 0 ? "text-blue-700" : "text-amber-700"}`}><AnimatedNumber value={Math.round(netWorth)} formatter={(v) => formatCurrency(Math.round(v), baseCurrency).replace(/\.\d+/, '')} /></p> : <Skeleton className="h-7 w-32 mt-1" />}
                    </div>
                </motion.div>

                {/* Tabs and Add Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setShowForm(false); setEditingItem(null); }}>
                        <TabsList className="bg-white border border-slate-200">
                            <TabsTrigger value="all">{t('networth_all')} ({assetsWithStocks.length + liabilities.length})</TabsTrigger>
                            <TabsTrigger value="assets">{t('networth_assets')} ({assetsWithStocks.length})</TabsTrigger>
                            <TabsTrigger value="liabilities">{t('networth_liabilities')} ({liabilities.length})</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    {!showForm && activeTab !== "all" && (
                        <Button 
                            onClick={() => { if (!currentUser) { setShowLoginPrompt(true); return; } setEditingItem(null); setShowForm(true); }}
                            disabled={!currentUser}
                            className={`h-11 ${activeTab === "assets" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-rose-500 hover:bg-rose-600"}`}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            {activeTab === "assets" ? t('networth_add_asset') : t('networth_add_liability')}
                        </Button>
                    )}
                </div>

                {/* Items Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map(i => (
                            <Skeleton key={i} className="h-40 rounded-xl" />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-16 bg-card rounded-2xl border border-slate-100"
                    >
                        <p className="text-slate-400 mb-4">
                            {t('networth_no_items')} {activeTab} {t('networth_no_items_added')}
                        </p>
                        <Button 
                            variant="outline"
                            disabled={!currentUser}
                            onClick={() => { if (!currentUser) { setShowLoginPrompt(true); return; } setShowForm(true); }}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            {activeTab === "assets" ? t('networth_add_first_asset') : t('networth_add_first_liability')}
                        </Button>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {items.map((item, index) => {
                            const isAsset = activeTab === "all" ? assetsWithStocks.some(a => a.id === item.id) : activeTab === "assets";
                            const sgdEq = item._isVirtual
                                ? totalStocksValue
                                : baseEquivalents[`${isAsset ? "asset" : "liability"}_${item.id}`];
                            return (
                                <AssetLiabilityCard
                                    key={item.id}
                                    item={item}
                                    isAsset={isAsset}
                                    onEdit={item._isVirtual ? undefined : handleEdit}
                                    onDelete={item._isVirtual ? undefined : handleDelete}
                                    index={index}
                                    sgdEquivalent={sgdEq}
                                    baseCurrency={baseCurrency}
                                />
                            );
                        })}
                    </div>
                )}

                {/* Net Worth Projection */}
                {projectionData.length > 0 && netWorth !== 0 && (
                    <div className="mt-8">
                        <NetWorthChart 
                            data={projectionData} 
                            currencySymbol={formatCurrency(0, baseCurrency).replace(/[\d,.\s]/g, '')} 
                        />
                    </div>
                )}
            </div>
        </div>
        </>
    );
}