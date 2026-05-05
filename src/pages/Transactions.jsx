import React, { useState, useEffect, useCallback, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import PullToRefresh from "@/components/mobile/PullToRefresh";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionList from "@/components/transactions/TransactionList";
import { getExchangeRates, formatCurrency } from "@/components/utils/CurrencyConverter";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { useLanguage } from "@/lib/LanguageContext";
import AnimatedNumber from "@/components/utils/AnimatedNumber";
import LoginPromptDialog from "@/components/ui/LoginPromptDialog";

export default function Transactions() {
    const { baseCurrency } = useBaseCurrency();
    const { t } = useLanguage();
    const [showForm, setShowForm] = useState(false);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const modalRef = useRef(null);

    useEffect(() => {
        document.title = "Transactions - FinBananas | Track Income & Expenses";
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
    const [editingTx, setEditingTx] = useState(null);
    const [filter, setFilter] = useState("income");
    const [baseEquivalents, setBaseEquivalents] = useState({});
    const [totalsBase, setTotalsBase] = useState({ income: 0, expense: 0 });
    const [totalsReady, setTotalsReady] = useState(false);

    const queryClient = useQueryClient();

    const handleRefresh = useCallback(async () => {
        await queryClient.invalidateQueries({ queryKey: ['transactions'] });
    }, [queryClient]);

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ['transactions', user?.email],
        queryFn: () => base44.entities.Transaction.filter({ created_by: user.email }, '-date', 100),
        enabled: !!user?.email,
        staleTime: 2 * 60 * 1000
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Transaction.create(data),
        onMutate: async (newData) => {
            await queryClient.cancelQueries({ queryKey: ['transactions'] });
            const previous = queryClient.getQueryData(['transactions']);
            queryClient.setQueryData(['transactions'], old => [
                { ...newData, id: `temp_${Date.now()}`, created_date: new Date().toISOString() },
                ...(old || [])
            ]);
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['transactions'], ctx.previous),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            setShowForm(false);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Transaction.update(id, data),
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: ['transactions'] });
            const previous = queryClient.getQueryData(['transactions']);
            queryClient.setQueryData(['transactions'], old =>
                (old || []).map(tx => tx.id === id ? { ...tx, ...data } : tx)
            );
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['transactions'], ctx.previous),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            setShowForm(false);
            setEditingTx(null);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Transaction.delete(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ['transactions'] });
            const previous = queryClient.getQueryData(['transactions']);
            queryClient.setQueryData(['transactions'], old => (old || []).filter(tx => tx.id !== id));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['transactions'], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['transactions'] })
    });

    const handleSubmit = (data) => {
        if (editingTx) {
            updateMutation.mutate({ id: editingTx.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (tx) => {
        setEditingTx(tx);
        setShowForm(true);
    };

    // Convert all transactions to base currency
    useEffect(() => {
        if (!baseCurrency) return;

        if (!transactions.length) {
            setTotalsBase({ income: 0, expense: 0 });
            setTotalsReady(true);
            return;
        }

        async function convertTransactions() {
            const rates = await getExchangeRates();
            const toBase = (amount, fromCurrency) => {
                if (!amount || fromCurrency === baseCurrency) return amount || 0;
                return (amount / (rates[fromCurrency] || 1)) * (rates[baseCurrency] || 1);
            };

            const equivalents = {};
            let incomeBase = 0;
            let expenseBase = 0;

            transactions.forEach(tx => {
                const baseAmount = toBase(tx.amount, tx.currency || baseCurrency);
                equivalents[tx.id] = baseAmount;
                if (tx.type === "income") incomeBase += baseAmount;
                else expenseBase += baseAmount;
            });

            setBaseEquivalents(equivalents);
            setTotalsBase({ income: incomeBase, expense: expenseBase });
            setTotalsReady(true);
        }

        convertTransactions();
    }, [transactions, baseCurrency]);

    const filteredTransactions = filter === "all" 
        ? transactions 
        : transactions.filter(tx => tx.type === filter);

    return (
        <PullToRefresh onRefresh={handleRefresh}>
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
                        onClick={() => { setShowForm(false); setEditingTx(null); }}
                    />
                    <div className="fixed inset-0 z-50 flex items-center justify-center md:items-center"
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
                            <TransactionForm
                                initialData={editingTx}
                                onSubmit={handleSubmit}
                                onCancel={() => { setShowForm(false); setEditingTx(null); }}
                                transactionType={filter !== "all" ? filter : undefined}
                            />
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>

        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
                >
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{t('transactions_title')}</h1>
                        <p className="text-slate-500 mt-1">{t('transactions_subtitle')}</p>
                    </div>

                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
                >
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 md:p-4">
                        <p className="text-xs md:text-sm text-emerald-600 font-medium truncate">{t('transactions_income')} ({baseCurrency})</p>
                        {totalsReady ? <p className="text-base md:text-2xl font-bold text-emerald-700 truncate"><AnimatedNumber value={totalsBase.income} formatter={(v) => formatCurrency(v, baseCurrency)} /></p> : <Skeleton className="h-7 w-32 mt-1" />}
                    </div>
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 md:p-4">
                        <p className="text-xs md:text-sm text-rose-600 font-medium truncate">{t('transactions_expenses')} ({baseCurrency})</p>
                        {totalsReady ? <p className="text-base md:text-2xl font-bold text-rose-700 truncate"><AnimatedNumber value={totalsBase.expense} formatter={(v) => formatCurrency(v, baseCurrency)} /></p> : <Skeleton className="h-7 w-32 mt-1" />}
                    </div>
                    <div className={`border rounded-xl p-3 md:p-4 ${!totalsReady || totalsBase.income - totalsBase.expense >= 0 ? "bg-blue-50 border-blue-100" : "bg-amber-50 border-amber-100"}`}>
                        <p className={`text-xs md:text-sm font-medium truncate ${!totalsReady || totalsBase.income - totalsBase.expense >= 0 ? "text-blue-600" : "text-amber-600"}`}>{t('dashboard_disposable')} ({baseCurrency})</p>
                        {totalsReady ? <p className={`text-base md:text-2xl font-bold truncate ${totalsBase.income - totalsBase.expense >= 0 ? "text-blue-700" : "text-amber-700"}`}><AnimatedNumber value={totalsBase.income - totalsBase.expense} formatter={(v) => formatCurrency(v, baseCurrency)} /></p> : <Skeleton className="h-7 w-32 mt-1" />}
                    </div>
                </motion.div>

                <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <Tabs value={filter} onValueChange={setFilter}>
                        <TabsList className="bg-white border border-slate-200">
                            <TabsTrigger value="all">{t('transactions_all')}</TabsTrigger>
                            <TabsTrigger value="income">{t('transactions_income')}</TabsTrigger>
                            <TabsTrigger value="expense">{t('transactions_expenses')}</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    {filter !== "all" && (
                        <Button
                            onClick={() => { if (!user) { setShowLoginPrompt(true); return; } setEditingTx(null); setShowForm(true); }}
                            disabled={!user}
                            className={`h-11 ${filter === "income" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-rose-500 hover:bg-rose-600"}`}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            {filter === "income" ? t('transactions_add_income') : t('transactions_add_expense')}
                        </Button>
                    )}
                </div>

                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3, 4, 5].map(i => (
                            <Skeleton key={i} className="h-20 rounded-xl" />
                        ))}
                    </div>
                ) : (
                    <TransactionList
                        transactions={filteredTransactions}
                        onEdit={handleEdit}
                        onDelete={(id) => deleteMutation.mutate(id)}
                        sgdEquivalents={baseEquivalents}
                        baseCurrency={baseCurrency}
                    />
                )}
            </div>
            </div>
            <LoginPromptDialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt} />
        </PullToRefresh>
    );
}