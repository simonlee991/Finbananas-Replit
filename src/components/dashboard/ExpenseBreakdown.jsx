import React from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useLanguage } from "@/lib/LanguageContext";

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

const ExpenseBreakdown = React.memo(({ data, baseCurrency = 'USD' }) => {
    const { t } = useLanguage();

    const categoryLabels = {
        housing: t('cat_housing'),
        utilities: t('cat_utilities'),
        groceries: t('cat_groceries'),
        transportation: t('cat_transportation'),
        healthcare: t('cat_healthcare'),
        entertainment: t('cat_entertainment'),
        dining: t('cat_dining'),
        shopping: t('cat_shopping'),
        insurance: t('cat_insurance'),
        debt_payment: t('cat_debt'),
        savings: t('cat_savings'),
        other_expense: t('cat_other')
    };
    const total = data.reduce((sum, item) => sum + item.value, 0);

    const formatCurrency = (value) => {
        const fractionDigits = ['JPY', 'KRW', 'VND', 'IDR'].includes(baseCurrency) ? 0 : 0;
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: baseCurrency,
            minimumFractionDigits: fractionDigits
        }).format(value);
    };

    const dataWithPct = data.map(item => ({
        ...item,
        percentage: total > 0 ? ((item.value / total) * 100).toFixed(1) : '0.0'
    }));

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="rounded-2xl bg-card p-6 shadow-sm border border-slate-100 dark:border-slate-800"
        >
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">{t('dash_expense_breakdown')}</h3>
            
            {data.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-6">No data found in Transactions</p>
            )}

            {/* Desktop: side by side */}
            <div className="hidden sm:flex items-center gap-6">
                <div className="w-56 h-56 flex-shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={dataWithPct}
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={70}
                                paddingAngle={2}
                                dataKey="value"
                                animationBegin={0}
                                animationDuration={600}
                                label={({ cx, cy, midAngle, outerRadius, percentage }) => {
                                    const RADIAN = Math.PI / 180;
                                    const radius = outerRadius + 18;
                                    const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                    const y = cy + radius * Math.sin(-midAngle * RADIAN);
                                    return (
                                        <text x={x} y={y} fill="#475569" textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight="600">
                                            {`${percentage}%`}
                                        </text>
                                    );
                                }}
                                labelLine={false}
                            >
                                {dataWithPct.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip 
                                formatter={(value) => formatCurrency(value)}
                                contentStyle={{ 
                                    borderRadius: '12px', 
                                    border: 'none', 
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                                    backgroundColor: '#1e293b',
                                    color: '#ffffff'
                                }}
                                labelStyle={{ color: '#94a3b8' }}
                                itemStyle={{ color: '#ffffff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="flex-1 space-y-2">
                    {dataWithPct.slice(0, 5).map((item, index) => (
                        <div key={item.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div 
                                    className="w-3 h-3 rounded-full" 
                                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                />
                                <span className="text-sm text-slate-600 dark:text-slate-300">
                                    {categoryLabels[item.name] || item.name}
                                </span>
                            </div>
                            <span className="text-sm font-medium text-slate-900 dark:text-white">
                                {formatCurrency(item.value)}
                            </span>
                        </div>
                    ))}
                    {data.length > 5 && (
                        <p className="text-xs text-slate-400 pt-2">+{data.length - 5} {t('dash_more_categories')}</p>
                    )}
                </div>
            </div>

            {/* Mobile: chart on top with % labels, items below */}
            <div className="sm:hidden flex flex-col items-center">
                <div className="w-full h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={dataWithPct}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={80}
                                paddingAngle={3}
                                dataKey="value"
                                animationBegin={0}
                                animationDuration={600}
                                label={({ cx, cy, midAngle, outerRadius, percentage }) => {
                                    const RADIAN = Math.PI / 180;
                                    const radius = outerRadius + 18;
                                    const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                    const y = cy + radius * Math.sin(-midAngle * RADIAN);
                                    return (
                                        <text x={x} y={y} fill="#475569" textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight="600">
                                            {`${percentage}%`}
                                        </text>
                                    );
                                }}
                                labelLine={false}
                            >
                                {dataWithPct.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip 
                                formatter={(value) => formatCurrency(value)}
                                contentStyle={{ 
                                    borderRadius: '12px', 
                                    border: 'none', 
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                                    backgroundColor: '#1e293b',
                                    color: '#ffffff'
                                }}
                                labelStyle={{ color: '#94a3b8' }}
                                itemStyle={{ color: '#ffffff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="w-full space-y-2 mt-2">
                    {dataWithPct.map((item, index) => (
                        <div key={item.name} className="flex items-center justify-between py-1">
                            <div className="flex items-center gap-2 min-w-0">
                                <div 
                                    className="w-3 h-3 rounded-full flex-shrink-0" 
                                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                />
                                <span className="text-xs text-slate-700 dark:text-slate-300 truncate">
                                    {categoryLabels[item.name] || item.name}
                                </span>
                            </div>
                            <span className="text-xs font-medium text-slate-900 dark:text-white flex-shrink-0 ml-2">{formatCurrency(item.value)}</span>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
});

ExpenseBreakdown.displayName = "ExpenseBreakdown";

export default ExpenseBreakdown;