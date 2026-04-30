import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, TrendingUp, Sparkles, ChevronLeft, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import InvestmentCard from "@/components/investments/InvestmentCard";
import InvestmentForm from "@/components/investments/InvestmentForm";
import InvestmentRecommendations from "@/components/investments/InvestmentRecommendations";
import PortfolioProjection from "@/components/investments/PortfolioProjection";
import MarketsTab from "@/components/markets/MarketsTab";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { useLanguage } from "@/lib/LanguageContext";
import { convertCurrency, formatCurrency } from "@/components/utils/CurrencyConverter";

export default function Investments() {
    const { baseCurrency } = useBaseCurrency();
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState("portfolio");

    useEffect(() => {
        document.title = "Investments - FinBananas | Portfolio Tracker & Recommendations";
    }, []);
    const [showForm, setShowForm] = useState(false);
    const [editingInvestment, setEditingInvestment] = useState(null);
    const [baseEquivalents, setBaseEquivalents] = useState({});
    const [financialData, setFinancialData] = useState(null);

    const queryClient = useQueryClient();

    const { data: currentUser } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    const { data: investments = [], isLoading } = useQuery({
        queryKey: ['investments', currentUser?.email],
        queryFn: () => base44.entities.Investment.filter({ created_by: currentUser.email }, '-purchase_date'),
        enabled: !!currentUser?.email
    });

    const { data: transactions = [] } = useQuery({
        queryKey: ['transactions', currentUser?.email],
        queryFn: () => base44.entities.Transaction.filter({ created_by: currentUser.email }, '-date', 500),
        enabled: !!currentUser?.email
    });

    const { data: assets = [] } = useQuery({
        queryKey: ['assets', currentUser?.email],
        queryFn: () => base44.entities.Asset.filter({ created_by: currentUser.email }),
        enabled: !!currentUser?.email
    });

    const { data: liabilities = [] } = useQuery({
        queryKey: ['liabilities', currentUser?.email],
        queryFn: () => base44.entities.Liability.filter({ created_by: currentUser.email }),
        enabled: !!currentUser?.email
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Investment.create(data),
        onMutate: async (newData) => {
            await queryClient.cancelQueries({ queryKey: ['investments'] });
            const previous = queryClient.getQueryData(['investments']);
            queryClient.setQueryData(['investments'], old => [{ ...newData, id: `temp_${Date.now()}` }, ...(old || [])]);
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['investments'], ctx.previous),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['investments'] }); setShowForm(false); }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Investment.update(id, data),
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: ['investments'] });
            const previous = queryClient.getQueryData(['investments']);
            queryClient.setQueryData(['investments'], old => (old || []).map(inv => inv.id === id ? { ...inv, ...data } : inv));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['investments'], ctx.previous),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['investments'] }); setShowForm(false); setEditingInvestment(null); }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Investment.delete(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ['investments'] });
            const previous = queryClient.getQueryData(['investments']);
            queryClient.setQueryData(['investments'], old => (old || []).filter(inv => inv.id !== id));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['investments'], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['investments'] })
    });

    // Convert investments to base currency
    useEffect(() => {
        async function convertInvestments() {
            if (!investments.length || !baseCurrency) return;
            
            const equivalents = {};
            for (const inv of investments) {
                const baseValue = await convertCurrency(inv.current_value, inv.currency || baseCurrency, baseCurrency);
                equivalents[inv.id] = baseValue;
            }
            setBaseEquivalents(equivalents);
        }
        convertInvestments();
    }, [investments, baseCurrency]);

    // Calculate financial data for recommendations
    useEffect(() => {
        async function calculateFinancialData() {
            if (!baseCurrency) return;

            const uniqueMonths = new Set(transactions.map(tx => tx.date?.substring(0, 7))).size || 1;
            
            let monthlyIncome = 0;
            let monthlyExpenses = 0;

            for (const tx of transactions) {
                const baseAmount = await convertCurrency(tx.amount, tx.currency || baseCurrency, baseCurrency);
                if (tx.type === "income") {
                    monthlyIncome += baseAmount;
                } else {
                    monthlyExpenses += baseAmount;
                }
            }

            monthlyIncome = monthlyIncome / uniqueMonths;
            monthlyExpenses = monthlyExpenses / uniqueMonths;

            let totalAssets = 0;
            let totalLiabilities = 0;

            for (const asset of assets) {
                totalAssets += await convertCurrency(asset.value, asset.currency || baseCurrency, baseCurrency);
            }

            for (const liability of liabilities) {
                totalLiabilities += await convertCurrency(liability.balance, liability.currency || baseCurrency, baseCurrency);
            }

            setFinancialData({
                monthlyIncome,
                monthlyExpenses,
                monthlySavings: monthlyIncome - monthlyExpenses,
                savingsRate: monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome * 100) : 0,
                netWorth: totalAssets - totalLiabilities
            });
        }

        calculateFinancialData();
    }, [transactions, assets, liabilities, baseCurrency]);

    const handleSubmit = (data) => {
        if (editingInvestment) {
            updateMutation.mutate({ id: editingInvestment.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (investment) => {
        setEditingInvestment(investment);
        setShowForm(true);
        setActiveTab("portfolio");
    };

    const handleAddRecommendation = (investmentData) => {
        createMutation.mutate(investmentData);
        setActiveTab("portfolio");
    };

    // Calculate totals - memoized
    const { totalInvested, totalCost, totalGainLoss, totalGainLossPercent } = useMemo(() => {
        const totalInvested = Object.values(baseEquivalents).reduce((sum, val) => sum + val, 0);
        const totalCost = investments.reduce((sum, inv) => {
            const baseAmount = baseEquivalents[inv.id] || 0;
            const costRatio = inv.current_value > 0 ? inv.amount_invested / inv.current_value : 0;
            return sum + (baseAmount * costRatio);
        }, 0);
        const totalGainLoss = totalInvested - totalCost;
        const totalGainLossPercent = totalCost > 0 ? ((totalGainLoss / totalCost) * 100).toFixed(2) : 0;

        return { totalInvested, totalCost, totalGainLoss, totalGainLossPercent };
    }, [baseEquivalents, investments]);

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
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
                                onClick={() => { setShowForm(false); setEditingInvestment(null); }}
                                className="md:hidden h-11 w-11 text-slate-600"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </Button>
                        )}
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">
                                {showForm ? (editingInvestment ? t('investments_edit') : t('investments_add')) : t('investments_title')}
                            </h1>
                            {!showForm && <p className="text-slate-500 mt-1">{t('investments_subtitle')}</p>}
                        </div>
                    </div>
                </motion.div>

                {/* Portfolio Summary */}
                {!isLoading && investments.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                    >
                        <div className="bg-card rounded-2xl p-6 border border-slate-100">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-2 rounded-lg bg-slate-100">
                                    <TrendingUp className="h-4 w-4 text-slate-600" />
                                </div>
                                <span className="text-sm text-slate-500 font-medium">{t('investments_total_value')}</span>
                            </div>
                            <p className="text-3xl font-bold text-slate-900">
                                {formatCurrency(totalInvested, baseCurrency)}
                            </p>
                        </div>
                        <div className="bg-card rounded-2xl p-6 border border-slate-100">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-2 rounded-lg bg-slate-100">
                                    <span className="text-sm font-semibold text-slate-600">💰</span>
                                </div>
                                <span className="text-sm text-slate-500 font-medium">{t('investments_total_invested')}</span>
                            </div>
                            <p className="text-3xl font-bold text-slate-900">
                                {formatCurrency(totalCost, baseCurrency)}
                            </p>
                        </div>
                        <div className={`rounded-2xl p-6 border ${
                            totalGainLoss >= 0 
                                ? "bg-emerald-50 border-emerald-100" 
                                : "bg-rose-50 border-rose-100"
                        }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <div className={`p-2 rounded-lg ${
                                    totalGainLoss >= 0 ? "bg-emerald-100" : "bg-rose-100"
                                }`}>
                                    <TrendingUp className={`h-4 w-4 ${
                                        totalGainLoss >= 0 ? "text-emerald-600" : "text-rose-600"
                                    }`} />
                                </div>
                                <span className={`text-sm font-medium ${
                                    totalGainLoss >= 0 ? "text-emerald-600" : "text-rose-600"
                                }`}>
                                    {t('investments_gain_loss')}
                                </span>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <p className={`text-3xl font-bold ${
                                    totalGainLoss >= 0 ? "text-emerald-700" : "text-rose-700"
                                }`}>
                                    {totalGainLoss >= 0 ? "+" : ""}{formatCurrency(totalGainLoss, baseCurrency)}
                                </p>
                                <span className={`text-lg font-semibold ${
                                    totalGainLoss >= 0 ? "text-emerald-600" : "text-rose-600"
                                }`}>
                                    ({totalGainLossPercent}%)
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Tabs */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setShowForm(false); setEditingInvestment(null); }}>
                        <TabsList className="bg-white border border-slate-200">
                            <TabsTrigger value="portfolio">
                                {t('investments_portfolio')} ({investments.length})
                            </TabsTrigger>
                            <TabsTrigger value="recommendations">
                                <Sparkles className="h-4 w-4 mr-2" />
                                {t('investments_recommendations')}
                            </TabsTrigger>
                            <TabsTrigger value="projection">
                                {t('investments_projection')}
                            </TabsTrigger>
                            <TabsTrigger value="markets">
                                <Globe className="h-4 w-4 mr-1" />
                                Markets
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                    {activeTab === "portfolio" && (
                        <Button 
                            onClick={() => { setEditingInvestment(null); setShowForm(true); }}
                            className="bg-violet-500 hover:bg-violet-600 h-11"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            {t('investments_add')}
                        </Button>
                    )}
                </div>

                {/* Form */}
                <AnimatePresence>
                    {showForm && activeTab === "portfolio" && (
                        <div className="mb-6">
                            <InvestmentForm
                                initialData={editingInvestment}
                                onSubmit={handleSubmit}
                                onCancel={() => { setShowForm(false); setEditingInvestment(null); }}
                                baseCurrency={baseCurrency}
                            />
                        </div>
                    )}
                </AnimatePresence>

                {/* Content */}
                {activeTab === "portfolio" && (
                    isLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[1, 2, 3].map(i => (
                                <Skeleton key={i} className="h-64 rounded-xl" />
                            ))}
                        </div>
                    ) : investments.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-16 bg-card rounded-2xl border border-slate-100"
                        >
                            <p className="text-slate-400 mb-4">{t('investments_no_investments')}</p>
                            <Button 
                                variant="outline"
                                onClick={() => setShowForm(true)}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                {t('investments_add_first')}
                            </Button>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {investments.map((investment, index) => (
                                <InvestmentCard
                                    key={investment.id}
                                    investment={investment}
                                    onEdit={handleEdit}
                                    onDelete={(id) => deleteMutation.mutate(id)}
                                    index={index}
                                    baseEquivalent={baseEquivalents[investment.id]}
                                    baseCurrency={baseCurrency}
                                />
                            ))}
                        </div>
                    )
                )}

                {activeTab === "recommendations" && financialData && (
                    <InvestmentRecommendations
                        financialData={financialData}
                        onAddInvestment={handleAddRecommendation}
                        baseCurrency={baseCurrency}
                    />
                )}

                {activeTab === "projection" && (
                    <PortfolioProjection
                        investments={investments}
                        monthlySavings={financialData?.monthlySavings || 0}
                        baseCurrency={baseCurrency}
                    />
                )}

                {activeTab === "markets" && <MarketsTab />}
            </div>
        </div>
    );
}