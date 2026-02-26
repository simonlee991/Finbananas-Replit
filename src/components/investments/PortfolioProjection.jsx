import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { TrendingUp, Info } from "lucide-react";
import { formatCurrency } from "@/components/utils/CurrencyConverter";

export default function PortfolioProjection({ investments, monthlySavings, baseCurrency }) {
    // Calculate projection data
    const generateProjection = () => {
        const currentYear = new Date().getFullYear();
        const totalInvested = investments.reduce((sum, inv) => sum + inv.current_value, 0);
        const avgReturn = investments.length > 0
            ? investments.reduce((sum, inv) => sum + (inv.expected_return || 7), 0) / investments.length
            : 7;

        const projectionData = [];
        let portfolioValue = totalInvested;
        let withContributions = totalInvested;

        for (let year = 0; year <= 10; year++) {
            projectionData.push({
                year: currentYear + year,
                withoutContributions: Math.round(portfolioValue),
                withContributions: Math.round(withContributions)
            });

            // Compound growth
            portfolioValue = portfolioValue * (1 + avgReturn / 100);
            
            // With monthly contributions
            const yearlyContribution = monthlySavings * 12;
            withContributions = (withContributions + yearlyContribution) * (1 + avgReturn / 100);
        }

        return { projectionData, avgReturn, totalInvested };
    };

    const { projectionData, avgReturn, totalInvested } = generateProjection();
    const projectedValue10Years = projectionData[10]?.withContributions || 0;
    const totalGain = projectedValue10Years - totalInvested;

    const formatCurrencyShort = (value) => {
        if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
        return value.toFixed(0);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
        >
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-slate-900">Portfolio Projection</h3>
                    <p className="text-sm text-slate-500 mt-1">
                        10-year forecast with {avgReturn.toFixed(1)}% avg. annual return
                    </p>
                </div>
                <div className="p-2 rounded-lg bg-violet-50">
                    <TrendingUp className="h-5 w-5 text-violet-600" />
                </div>
            </div>

            {investments.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                    <Info className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Add investments to see portfolio projections</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="text-center p-3 bg-slate-50 rounded-lg">
                            <p className="text-xs text-slate-500 mb-1">Current Value</p>
                            <p className="text-lg font-bold text-slate-900">
                                {formatCurrency(totalInvested, baseCurrency)}
                            </p>
                        </div>
                        <div className="text-center p-3 bg-violet-50 rounded-lg">
                            <p className="text-xs text-violet-600 mb-1">10-Year Projection</p>
                            <p className="text-lg font-bold text-violet-700">
                                {formatCurrency(projectedValue10Years, baseCurrency)}
                            </p>
                        </div>
                        <div className="text-center p-3 bg-emerald-50 rounded-lg">
                            <p className="text-xs text-emerald-600 mb-1">Potential Gain</p>
                            <p className="text-lg font-bold text-emerald-700">
                                +{formatCurrency(totalGain, baseCurrency)}
                            </p>
                        </div>
                    </div>

                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={projectionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis 
                                    dataKey="year" 
                                    axisLine={false} 
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    tickFormatter={(value) => formatCurrencyShort(value)}
                                />
                                <Tooltip 
                                    formatter={(value) => [formatCurrency(value, baseCurrency), ""]}
                                    contentStyle={{ 
                                        borderRadius: '12px', 
                                        border: 'none', 
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                        padding: '12px 16px'
                                    }}
                                />
                                <Legend 
                                    verticalAlign="top"
                                    height={36}
                                    iconType="line"
                                />
                                <Line
                                    type="monotone"
                                    dataKey="withoutContributions"
                                    name="Without New Investments"
                                    stroke="#94a3b8"
                                    strokeWidth={2}
                                    dot={false}
                                    strokeDasharray="5 5"
                                />
                                <Line
                                    type="monotone"
                                    dataKey="withContributions"
                                    name="With Monthly Savings"
                                    stroke="#8b5cf6"
                                    strokeWidth={3}
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-4 p-4 bg-blue-50 rounded-lg flex items-start gap-3">
                        <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-blue-800">
                            <p className="font-medium mb-1">Projection Assumptions:</p>
                            <ul className="space-y-1 text-xs">
                                <li>• Based on your portfolio's average expected return of {avgReturn.toFixed(1)}%</li>
                                <li>• Includes monthly savings of {formatCurrency(monthlySavings, baseCurrency)}</li>
                                <li>• Assumes reinvestment of all returns</li>
                                <li>• Past performance does not guarantee future results</li>
                            </ul>
                        </div>
                    </div>
                </>
            )}
        </motion.div>
    );
}