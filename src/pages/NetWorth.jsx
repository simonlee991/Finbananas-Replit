import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, TrendingUp, Scale, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import AssetLiabilityForm from "@/components/assets/AssetLiabilityForm";
import AssetLiabilityCard from "@/components/assets/AssetLiabilityCard";
import NetWorthChart from "@/components/dashboard/NetWorthChart";
import { format } from "date-fns";
import { convertToSGD, formatSGD } from "@/components/utils/CurrencyConverter";

export default function NetWorth() {
    const [activeTab, setActiveTab] = useState("assets");
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [sgdEquivalents, setSgdEquivalents] = useState({});
    const [totalsSGD, setTotalsSGD] = useState({ assets: 0, liabilities: 0 });

    const queryClient = useQueryClient();

    const { data: assets = [], isLoading: loadingAssets } = useQuery({
        queryKey: ['assets'],
        queryFn: () => base44.entities.Asset.list()
    });

    const { data: liabilities = [], isLoading: loadingLiab } = useQuery({
        queryKey: ['liabilities'],
        queryFn: () => base44.entities.Liability.list()
    });

    const { data: transactions = [] } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => base44.entities.Transaction.list('-date', 100)
    });

    const isLoading = loadingAssets || loadingLiab;

    // Convert to SGD
    useEffect(() => {
        async function convertToSGDAll() {
            if (isLoading) return;

            const equivalents = {};
            let assetsSGD = 0;
            let liabilitiesSGD = 0;

            for (const asset of assets) {
                const sgdValue = await convertToSGD(asset.value, asset.currency || "SGD");
                equivalents[`asset_${asset.id}`] = sgdValue;
                assetsSGD += sgdValue;
            }

            for (const liability of liabilities) {
                const sgdValue = await convertToSGD(liability.balance, liability.currency || "SGD");
                equivalents[`liability_${liability.id}`] = sgdValue;
                liabilitiesSGD += sgdValue;
            }

            setSgdEquivalents(equivalents);
            setTotalsSGD({ assets: assetsSGD, liabilities: liabilitiesSGD });
        }

        convertToSGDAll();
    }, [assets, liabilities, isLoading]);

    // Asset mutations
    const createAsset = useMutation({
        mutationFn: (data) => base44.entities.Asset.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['assets'] });
            setShowForm(false);
        }
    });

    const updateAsset = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Asset.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['assets'] });
            setShowForm(false);
            setEditingItem(null);
        }
    });

    const deleteAsset = useMutation({
        mutationFn: (id) => base44.entities.Asset.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['assets'] })
    });

    // Liability mutations
    const createLiability = useMutation({
        mutationFn: (data) => base44.entities.Liability.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['liabilities'] });
            setShowForm(false);
        }
    });

    const updateLiability = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Liability.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['liabilities'] });
            setShowForm(false);
            setEditingItem(null);
        }
    });

    const deleteLiability = useMutation({
        mutationFn: (id) => base44.entities.Liability.delete(id),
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

    // Calculations in SGD
    const totalAssets = totalsSGD.assets;
    const totalLiabilities = totalsSGD.liabilities;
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
    
    for (let year = 0; year <= 10; year++) {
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
                    <h1 className="text-3xl font-bold text-slate-900">Net Worth</h1>
                    <p className="text-slate-500 mt-1">Manage your assets and liabilities</p>
                </motion.div>

                {/* Net Worth Summary */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                >
                    <div className="bg-emerald-500 rounded-2xl p-6 text-white">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="h-5 w-5 opacity-80" />
                            <span className="text-emerald-100 font-medium">Total Assets (SGD)</span>
                        </div>
                        <p className="text-3xl font-bold">{formatSGD(totalAssets)}</p>
                    </div>
                    <div className="bg-amber-500 rounded-2xl p-6 text-white">
                        <div className="flex items-center gap-2 mb-2">
                            <ArrowRight className="h-5 w-5 opacity-80" />
                            <span className="text-amber-100 font-medium">Total Liabilities (SGD)</span>
                        </div>
                        <p className="text-3xl font-bold">{formatSGD(totalLiabilities)}</p>
                    </div>
                    <div className={`${netWorth >= 0 ? "bg-slate-900" : "bg-rose-500"} rounded-2xl p-6 text-white`}>
                        <div className="flex items-center gap-2 mb-2">
                            <Scale className="h-5 w-5 opacity-80" />
                            <span className="opacity-80 font-medium">Net Worth (SGD)</span>
                        </div>
                        <p className="text-3xl font-bold">{formatSGD(netWorth)}</p>
                    </div>
                </motion.div>

                {/* Net Worth Projection */}
                {projectionData.length > 0 && netWorth !== 0 && (
                    <div className="mb-8">
                        <NetWorthChart data={projectionData} />
                    </div>
                )}

                {/* Tabs and Add Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setShowForm(false); setEditingItem(null); }}>
                        <TabsList className="bg-white border border-slate-200">
                            <TabsTrigger value="assets">Assets ({assets.length})</TabsTrigger>
                            <TabsTrigger value="liabilities">Liabilities ({liabilities.length})</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <Button 
                        onClick={() => { setEditingItem(null); setShowForm(true); }}
                        className={activeTab === "assets" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-amber-500 hover:bg-amber-600"}
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Add {activeTab === "assets" ? "Asset" : "Liability"}
                    </Button>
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
                        className="text-center py-16 bg-white rounded-2xl border border-slate-100"
                    >
                        <p className="text-slate-400 mb-4">
                            No {activeTab} added yet
                        </p>
                        <Button 
                            variant="outline"
                            onClick={() => setShowForm(true)}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add your first {activeTab === "assets" ? "asset" : "liability"}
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
                                sgdEquivalent={sgdEquivalents[`${activeTab === "assets" ? "asset" : "liability"}_${item.id}`]}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}