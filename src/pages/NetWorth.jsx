import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, TrendingUp, Scale, ArrowRight, ChevronLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import AssetLiabilityForm from "@/components/assets/AssetLiabilityForm";
import AssetLiabilityCard from "@/components/assets/AssetLiabilityCard";
import NetWorthChart from "@/components/dashboard/NetWorthChart";
import AssetLiabilityChart from "@/components/dashboard/AssetLiabilityChart";
import { format } from "date-fns";
import { convertCurrency, formatCurrency } from "@/components/utils/CurrencyConverter";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";

export default function NetWorth() {
    const { baseCurrency } = useBaseCurrency();
    const [activeTab, setActiveTab] = useState("assets");

    useEffect(() => {
        document.title = "Net Worth - FinBananas | Assets & Liabilities Tracker";
    }, []);
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [baseEquivalents, setBaseEquivalents] = useState({});
    const [totalsBase, setTotalsBase] = useState({ assets: 0, liabilities: 0 });

    const queryClient = useQueryClient();

    const { data: currentUser } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    const { data: assets = [], isLoading: loadingAssets } = useQuery({
        queryKey: ['assets', currentUser?.email],
        queryFn: () => base44.entities.Asset.filter({ created_by: currentUser.email }),
        enabled: !!currentUser?.email
    });

    const { data: liabilities = [], isLoading: loadingLiab } = useQuery({
        queryKey: ['liabilities', currentUser?.email],
        queryFn: () => base44.entities.Liability.filter({ created_by: currentUser.email }),
        enabled: !!currentUser?.email
    });

    const { data: transactions = [] } = useQuery({
        queryKey: ['transactions', currentUser?.email],
        queryFn: () => base44.entities.Transaction.filter({ created_by: currentUser.email }, '-date', 500),
        enabled: !!currentUser?.email
    });

    const isLoading = loadingAssets || loadingLiab;

    // Convert to base currency
    useEffect(() => {
        async function convertToBaseCurrencyAll() {
            if (isLoading || !baseCurrency) return;

            const equivalents = {};
            let assetsBase = 0;
            let liabilitiesBase = 0;

            for (const asset of assets) {
                const baseValue = await convertCurrency(asset.value, asset.currency || baseCurrency, baseCurrency);
                equivalents[`asset_${asset.id}`] = baseValue;
                assetsBase += baseValue;
            }

            for (const liability of liabilities) {
                const baseValue = await convertCurrency(liability.balance, liability.currency || baseCurrency, baseCurrency);
                equivalents[`liability_${liability.id}`] = baseValue;
                liabilitiesBase += baseValue;
            }

            setBaseEquivalents(equivalents);
            setTotalsBase({ assets: assetsBase, liabilities: liabilitiesBase });
        }

        convertToBaseCurrencyAll();
    }, [assets, liabilities, isLoading, baseCurrency]);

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
        if (activeTab === "assets") {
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

    const handleEdit = (item) => {
        setEditingItem(item);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (activeTab === "assets") {
            deleteAsset.mutate(id);
        } else {
            deleteLiability.mutate(id);
        }
    };

    // Calculations in base currency
    const totalAssets = totalsBase.assets;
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

    const items = activeTab === "assets" ? assets : liabilities;

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3">
                        {showForm && (
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => { setShowForm(false); setEditingItem(null); }}
                                className="md:hidden h-11 w-11 text-slate-600"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </Button>
                        )}
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">
                                {showForm ? (editingItem ? `Edit ${activeTab === "assets" ? "Asset" : "Liability"}` : `Add ${activeTab === "assets" ? "Asset" : "Liability"}`) : "Net Worth"}
                            </h1>
                            {!showForm && <p className="text-slate-500 mt-1">Manage your assets and liabilities</p>}
                        </div>
                    </div>
                </motion.div>

                {/* Debt-to-Asset Alert */}
                {totalLiabilities > totalAssets * 0.5 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3"
                    >
                        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                        <p className="text-amber-800">
                            Your debt-to-asset ratio is {((totalLiabilities / totalAssets) * 100).toFixed(0)}%. 
                            Consider focusing on debt reduction.
                        </p>
                    </motion.div>
                )}

                {/* Net Worth Summary */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                >
                    <div className="bg-emerald-500 rounded-2xl p-6 text-white">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="h-5 w-5 opacity-80" />
                            <span className="text-emerald-100 font-medium">Total Assets ({baseCurrency})</span>
                        </div>
                        <p className="text-3xl font-bold">{formatCurrency(Math.round(totalAssets), baseCurrency).replace(/\.\d+/, '')}</p>
                    </div>
                    <div className="bg-amber-500 rounded-2xl p-6 text-white">
                        <div className="flex items-center gap-2 mb-2">
                            <ArrowRight className="h-5 w-5 opacity-80" />
                            <span className="text-amber-100 font-medium">Total Liabilities ({baseCurrency})</span>
                        </div>
                        <p className="text-3xl font-bold">{formatCurrency(Math.round(totalLiabilities), baseCurrency).replace(/\.\d+/, '')}</p>
                    </div>
                    <div className={`${netWorth >= 0 ? "bg-slate-900" : "bg-rose-500"} rounded-2xl p-6 text-white`}>
                        <div className="flex items-center gap-2 mb-2">
                            <Scale className="h-5 w-5 opacity-80" />
                            <span className="opacity-80 font-medium">Net Worth ({baseCurrency})</span>
                        </div>
                        <p className="text-3xl font-bold">{formatCurrency(Math.round(netWorth), baseCurrency).replace(/\.\d+/, '')}</p>
                    </div>
                </motion.div>

                {/* Asset Liability Composition */}
                <div className="mb-8">
                    <AssetLiabilityChart 
                        totalAssets={totalAssets} 
                        totalLiabilities={totalLiabilities}
                        formatCurrency={(value) => formatCurrency(value, baseCurrency)}
                        assets={assets}
                        liabilities={liabilities}
                        baseEquivalents={baseEquivalents}
                    />
                </div>

                {/* Tabs and Add Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setShowForm(false); setEditingItem(null); }}>
                        <TabsList className="bg-white border border-slate-200">
                            <TabsTrigger value="assets">Assets ({assets.length})</TabsTrigger>
                            <TabsTrigger value="liabilities">Liabilities ({liabilities.length})</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    {!showForm && (
                        <Button 
                            onClick={() => { setEditingItem(null); setShowForm(true); }}
                            className={`h-11 ${activeTab === "assets" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-amber-500 hover:bg-amber-600"}`}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            {`Add ${activeTab === "assets" ? "Asset" : "Liability"}`}
                        </Button>
                    )}
                </div>

                {/* Form */}
                <AnimatePresence>
                    {showForm && (
                        <div className="mb-6">
                            <AssetLiabilityForm
                                mode={activeTab === "assets" ? "asset" : "liability"}
                                initialData={editingItem}
                                onSubmit={handleSubmit}
                                onCancel={() => { setShowForm(false); setEditingItem(null); }}
                            />
                        </div>
                    )}
                </AnimatePresence>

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
                            No {activeTab} added yet
                        </p>
                        <Button 
                            variant="outline"
                            onClick={() => setShowForm(true)}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            {`Add your first ${activeTab === "assets" ? "asset" : "liability"}`}
                        </Button>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {items.map((item, index) => (
                            <AssetLiabilityCard
                                key={item.id}
                                item={item}
                                isAsset={activeTab === "assets"}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                index={index}
                                sgdEquivalent={baseEquivalents[`${activeTab === "assets" ? "asset" : "liability"}_${item.id}`]}
                                baseCurrency={baseCurrency}
                            />
                        ))}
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
    );
}