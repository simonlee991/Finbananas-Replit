import React from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

const categoryLabels = {
    housing: "Housing",
    utilities: "Utilities",
    groceries: "Groceries",
    transportation: "Transport",
    healthcare: "Healthcare",
    entertainment: "Entertainment",
    dining: "Dining",
    shopping: "Shopping",
    insurance: "Insurance",
    debt_payment: "Debt",
    savings: "Savings",
    other_expense: "Other"
};

const ExpenseBreakdown = React.memo(({ data, baseCurrency = 'USD' }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    const formatCurrency = (value) => {
        const fractionDigits = ['JPY', 'KRW', 'VND', 'IDR'].includes(baseCurrency) ? 0 : 0;
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: baseCurrency,
            minimumFractionDigits: fractionDigits
        }).format(value);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100"
        >
            <h3 className="text-lg font-semibold text-slate-900 mb-6">Expense Breakdown</h3>
            
            <div className="flex items-center gap-6">
                <div className="w-48 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={70}
                                paddingAngle={2}
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip 
                                formatter={(value) => formatCurrency(value)}
                                contentStyle={{ 
                                    borderRadius: '12px', 
                                    border: 'none', 
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="flex-1 space-y-2">
                    {data.slice(0, 5).map((item, index) => (
                        <div key={item.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div 
                                    className="w-3 h-3 rounded-full" 
                                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                />
                                <span className="text-sm text-slate-600">
                                    {categoryLabels[item.name] || item.name}
                                </span>
                            </div>
                            <span className="text-sm font-medium text-slate-900">
                                {formatCurrency(item.value)}
                            </span>
                        </div>
                    ))}
                    {data.length > 5 && (
                        <p className="text-xs text-slate-400 pt-2">+{data.length - 5} more categories</p>
                    )}
                </div>
            </div>
        </motion.div>
    );
});

ExpenseBreakdown.displayName = "ExpenseBreakdown";

export default ExpenseBreakdown;