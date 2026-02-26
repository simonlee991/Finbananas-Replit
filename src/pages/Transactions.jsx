import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Filter, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionList from "@/components/transactions/TransactionList";
import { convertToSGD, formatSGD } from "@/components/utils/CurrencyConverter";

export default function Transactions() {
    const [showForm, setShowForm] = useState(false);
    const [editingTx, setEditingTx] = useState(null);
    const [filter, setFilter] = useState("all");
    const [sgdEquivalents, setSgdEquivalents] = useState({});
    const [totalsSGD, setTotalsSGD] = useState({ income: 0, expense: 0 });

    const queryClient = useQueryClient();

    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => base44.entities.Transaction.list('-date', 100)
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Transaction.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            setShowForm(false);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Transaction.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            setShowForm(false);
            setEditingTx(null);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Transaction.delete(id),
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

    // Convert all transactions to SGD
    useEffect(() => {
        async function convertTransactions() {
            if (!transactions.length) return;
            
            const equivalents = {};
            let incomeSGD = 0;
            let expenseSGD = 0;

            for (const tx of transactions) {
                const sgdAmount = await convertToSGD(tx.amount, tx.currency || "SGD");
                equivalents[tx.id] = sgdAmount;
                
                if (tx.type === "income") {
                    incomeSGD += sgdAmount;
                } else {
                    expenseSGD += sgdAmount;
                }
            }

            setSgdEquivalents(equivalents);
            setTotalsSGD({ income: incomeSGD, expense: expenseSGD });
        }

        convertTransactions();
    }, [transactions]);

    const filteredTransactions = filter === "all" 
        ? transactions 
        : transactions.filter(tx => tx.type === filter);

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
                >
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Transactions</h1>
                        <p className="text-slate-500 mt-1">Track your income and expenses</p>
                    </div>
                    <Button 
                        onClick={() => { setEditingTx(null); setShowForm(true); }}
                        className="bg-slate-900 hover:bg-slate-800"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Transaction
                    </Button>
                </motion.div>

                <AnimatePresence>
                    {showForm && (
                        <div className="mb-6">
                            <TransactionForm
                                initialData={editingTx}
                                onSubmit={handleSubmit}
                                onCancel={() => { setShowForm(false); setEditingTx(null); }}
                            />
                        </div>
                    )}
                </AnimatePresence>

                {!isLoading && transactions.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-2 gap-4 mb-6"
                    >
                        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                            <p className="text-sm text-emerald-600 font-medium">Total Income (SGD)</p>
                            <p className="text-2xl font-bold text-emerald-700">{formatSGD(totalsSGD.income)}</p>
                        </div>
                        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4">
                            <p className="text-sm text-rose-600 font-medium">Total Expenses (SGD)</p>
                            <p className="text-2xl font-bold text-rose-700">{formatSGD(totalsSGD.expense)}</p>
                        </div>
                    </motion.div>
                )}

                <div className="mb-6">
                    <Tabs value={filter} onValueChange={setFilter}>
                        <TabsList className="bg-white border border-slate-200">
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="income">Income</TabsTrigger>
                            <TabsTrigger value="expense">Expenses</TabsTrigger>
                        </TabsList>
                    </Tabs>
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
                        sgdEquivalents={sgdEquivalents}
                    />
                )}
            </div>
        </div>
    );
}