import React, { useRef } from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { TrendingUp, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import html2canvas from "html2canvas";

const NetWorthChart = React.memo(({ data, title = "Net Worth Projection", currencySymbol = "$" }) => {
    const chartRef = useRef(null);

    const copyrightRef = useRef(null);

    const handleDownload = async () => {
        if (!chartRef.current) return;

        if (copyrightRef.current) copyrightRef.current.style.display = 'block';
        const canvas = await html2canvas(chartRef.current, {
            backgroundColor: "#ffffff",
            scale: 2
        });
        if (copyrightRef.current) copyrightRef.current.style.display = 'none';

        const link = document.createElement("a");
        link.download = `net-worth-projection-${new Date().toISOString().split('T')[0]}.png`;
        link.href = canvas.toDataURL();
        link.click();
    };
    const formatCurrency = (value) => {
        if (value >= 1000000) return `${currencySymbol}${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `${currencySymbol}${(value / 1000).toFixed(0)}K`;
        return `${currencySymbol}${value}`;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-2xl bg-card p-6 shadow-sm border border-slate-100 dark:border-slate-800"
        >
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">10-year projection based on current trajectory</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownload}
                        className="hidden md:inline-flex gap-2"
                    >
                        <Download className="h-4 w-4" />
                        Download
                    </Button>
                    <div className="p-2 rounded-lg bg-emerald-50">
                        <TrendingUp className="h-5 w-5 text-emerald-600" />
                    </div>
                </div>
            </div>
            
            <div ref={chartRef} className="bg-card dark:bg-slate-900 p-4">
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.2)" />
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
                            tickFormatter={formatCurrency}
                        />
                        <Tooltip 
                            formatter={(value) => [formatCurrency(value), "Net Worth"]}
                            contentStyle={{ 
                                borderRadius: '12px', 
                                border: 'none', 
                                boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                                padding: '12px 16px',
                                backgroundColor: '#1e293b',
                                color: '#ffffff'
                            }}
                            labelStyle={{ color: '#94a3b8' }}
                            itemStyle={{ color: '#ffffff' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#10b981"
                            strokeWidth={2}
                            fill="url(#netWorthGradient)"
                        />
                    </AreaChart>
                    </ResponsiveContainer>
                </div>
                <div ref={copyrightRef} style={{ display: 'none' }} className="mt-3 text-xs text-slate-400">Copyright@FinBananas</div>
            </div>
            <p className="mt-4 text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                <span className="font-medium text-slate-500 dark:text-slate-400">Note:</span> Projection is calculated by applying the weighted average expected growth rate of your current assets compounded annually, plus your estimated monthly savings (income minus expenses) accumulated each year. Liabilities are subtracted at each year-end. Past performance is not indicative of future results.
            </p>
        </motion.div>
    );
});

NetWorthChart.displayName = "NetWorthChart";

export default NetWorthChart;