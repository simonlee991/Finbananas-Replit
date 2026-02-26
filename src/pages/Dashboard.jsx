import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, Target, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import StatCard from "@/components/dashboard/StatCard";
import NetWorthChart from "@/components/dashboard/NetWorthChart";
import ExpenseBreakdown from "@/components/dashboard/ExpenseBreakdown";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

export default function Dashboard() {
    const { data: transactions = [], isLoading: loadingTx } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => base44.entities.Transaction.list('-date', 100)
    });

    const { data: assets = [], isLoading: loadingAssets } = useQuery({
        queryKey: ['assets'],
        queryFn: () => base44.entities.Asset.list()
    });

    const { data: liabilities = [], isLoading: loadingLiab } = useQuery({
        queryKey: ['liabilities'],
        queryFn: () => base44.entities.Liability.list()
    });

    const isLoading = loadingTx || loadingAssets || loadingLiab;

    // Calculate metrics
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

    const monthlyIncome = currentMonthTx
        .filter(tx => tx.type === "income")
        .reduce((sum, tx) => sum + tx.amount, 0);

    const monthlyExpenses = currentMonthTx
        .filter(tx => tx.type === "expense")
        .reduce((sum, tx) => sum + tx.amount, 0);

    const lastMonthExpenses = lastMonthTx
        .filter(tx => tx.type === "expense")
        .reduce((sum, tx) => sum + tx.amount, 0);

    const expenseChange = lastMonthExpenses > 0 
        ? ((monthlyExpenses - lastMonthExpenses) / lastMonthExpenses * 100).toFixed(1)
        : 0;

    const totalAssets = assets.reduce((sum, a) => sum + (a.value || 0), 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + (l.balance || 0), 0);
    const netWorth = totalAssets - totalLiabilities;

    const savingsRate = monthlyIncome > 0 
        ? ((monthlyIncome - monthlyExpenses) / monthlyIncome * 100)
        : 0;

    // Expense breakdown
    const expenseByCategory = currentMonthTx
        .filter(tx => tx.type === "expense")
        .reduce((acc, tx) => {
            acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
            return acc;
        }, {});

    const expenseBreakdownData = Object.entries(expenseByCategory)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

    // Net worth projection (10 years)
    const avgGrowthRate = 0.07; // 7% average growth
    const monthlySavings = monthlyIncome - monthlyExpenses;
    const projectionData = [];
    let projectedNetWorth = netWorth;
    
    for (let year = 0; year <= 10; year++) {
        projectionData.push({
            year: format(new Date(now.getFullYear() + year, 0, 1), "yyyy"),
            value: Math.round(projectedNetWorth)
        });
        projectedNetWorth = projectedNetWorth * (1 + avgGrowthRate) + (monthlySavings * 12);
    }

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold text-slate-900">Financial Dashboard</h1>
                    <p className="text-slate-500 mt-1">
                        {format(now, "MMMM yyyy")} Overview
                    </p>
                </motion.div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {[1, 2, 3, 4].map(i => (
                            <Skeleton key={i} className="h-36 rounded-2xl" />
                        ))}
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <StatCard
                                title="Net Worth"
                                value={formatCurrency(netWorth)}
                                icon={Wallet}
                                trend={netWorth > 0 ? "On track" : ""}
                                trendUp={netWorth > 0}
                                delay={0}
                            />
                            <StatCard
                                title="Monthly Income"
                                value={formatCurrency(monthlyIncome)}
                                icon={TrendingUp}
                                delay={0.1}
                            />
                            <StatCard
                                title="Monthly Expenses"
                                value={formatCurrency(monthlyExpenses)}
                                icon={TrendingDown}
                                trend={expenseChange !== 0 ? `${Math.abs(expenseChange)}% vs last month` : ""}
                                trendUp={Number(expenseChange) < 0}
                                delay={0.2}
                            />
                            <StatCard
                                title="Savings Rate"
                                value={`${savingsRate.toFixed(1)}%`}
                                subtitle={formatCurrency(monthlyIncome - monthlyExpenses) + "/mo"}
                                icon={PiggyBank}
                                trend={savingsRate >= 20 ? "Excellent" : savingsRate >= 10 ? "Good" : "Needs improvement"}
                                trendUp={savingsRate >= 10}
                                delay={0.3}
                            />
                        </div>

                        {totalLiabilities > totalAssets * 0.5 && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3"
                            >
                                <AlertTriangle className="h-5 w-5 text-amber-600" />
                                <p className="text-amber-800">
                                    Your debt-to-asset ratio is {((totalLiabilities / totalAssets) * 100).toFixed(0)}%. 
                                    Consider focusing on debt reduction.
                                </p>
                            </motion.div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2">
                                <NetWorthChart data={projectionData} />
                            </div>
                            <ExpenseBreakdown data={expenseBreakdownData} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="bg-white rounded-2xl p-6 border border-slate-100"
                            >
                                <h3 className="font-semibold text-slate-900 mb-4">Total Assets</h3>
                                <p className="text-3xl font-bold text-emerald-600 mb-4">
                                    {formatCurrency(totalAssets)}
                                </p>
                                <div className="space-y-2">
                                    {assets.slice(0, 3).map(asset => (
                                        <div key={asset.id} className="flex justify-between text-sm">
                                            <span className="text-slate-600">{asset.name}</span>
                                            <span className="font-medium">{formatCurrency(asset.value)}</span>
                                        </div>
                                    ))}
                                    {assets.length > 3 && (
                                        <p className="text-xs text-slate-400">+{assets.length - 3} more assets</p>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="bg-white rounded-2xl p-6 border border-slate-100"
                            >
                                <h3 className="font-semibold text-slate-900 mb-4">Total Liabilities</h3>
                                <p className="text-3xl font-bold text-amber-600 mb-4">
                                    {formatCurrency(totalLiabilities)}
                                </p>
                                <div className="space-y-2">
                                    {liabilities.slice(0, 3).map(liability => (
                                        <div key={liability.id} className="flex justify-between text-sm">
                                            <span className="text-slate-600">{liability.name}</span>
                                            <span className="font-medium">{formatCurrency(liability.balance)}</span>
                                        </div>
                                    ))}
                                    {liabilities.length > 3 && (
                                        <p className="text-xs text-slate-400">+{liabilities.length - 3} more debts</p>
                                    )}
                                </div>
                            </motion.div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}