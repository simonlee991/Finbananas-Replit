import React, { useRef, useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { TrendingUp, Download, Target, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import html2canvas from "html2canvas";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const NetWorthChart = React.memo(({ data, title = "Net Worth Projection", currencySymbol = "$" }) => {
    const chartRef = useRef(null);
    const copyrightRef = useRef(null);
    const [fireTarget, setFireTarget] = useState("");
    const queryClient = useQueryClient();

    const { data: userSettings } = useQuery({
        queryKey: ['userSettings'],
        queryFn: async () => {
            const settings = await base44.entities.UserSettings.list();
            return settings[0] || null;
        }
    });

    const updateSettingsMutation = useMutation({
        mutationFn: async (fireTargetValue) => {
            if (userSettings?.id) {
                await base44.entities.UserSettings.update(userSettings.id, {
                    fire_target: fireTargetValue
                });
            } else {
                await base44.entities.UserSettings.create({
                    fire_target: fireTargetValue
                });
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['userSettings'] });
        }
    });

    useEffect(() => {
        if (userSettings?.fire_target) {
            setFireTarget(userSettings.fire_target.toString());
        }
    }, [userSettings]);

    const handleFireTargetChange = (value) => {
        setFireTarget(value);
        if (value && !isNaN(parseFloat(value))) {
            updateSettingsMutation.mutate(parseFloat(value));
        }
    };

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

    const { intersectionYear, yearsToFire } = useMemo(() => {
        const target = parseFloat(fireTarget);
        if (!target || isNaN(target) || !data || data.length === 0) {
            return { intersectionYear: null, yearsToFire: null };
        }

        // Find the year where net worth crosses the FIRE target
        for (let i = 0; i < data.length; i++) {
            if (data[i].value >= target) {
                const currentYear = new Date().getFullYear();
                const targetYear = data[i].year;
                return {
                    intersectionYear: targetYear,
                    yearsToFire: targetYear - currentYear
                };
            }
        }

        return { intersectionYear: null, yearsToFire: null };
    }, [fireTarget, data]);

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
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">15-year projection based on current trajectory</p>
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

            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20 border border-purple-100 dark:border-purple-900">
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-end">
                    <div>
                        <Label htmlFor="fireTarget" className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                            <Target className="h-4 w-4 text-purple-600" />
                            F.I.R.E Target ({currencySymbol})
                        </Label>
                        <Input
                            id="fireTarget"
                            type="number"
                            placeholder="e.g., 1000000"
                            value={fireTarget}
                            onChange={(e) => handleFireTargetChange(e.target.value)}
                            className="bg-white dark:bg-slate-900 border-purple-200 dark:border-purple-800 focus:ring-purple-500"
                        />
                    </div>
                    {yearsToFire !== null && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="px-4 py-3 rounded-lg bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 shadow-sm whitespace-nowrap"
                        >
                            <div className="text-xs text-slate-500 dark:text-slate-400">Time to F.I.R.E</div>
                            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                {yearsToFire} {yearsToFire === 1 ? 'year' : 'years'}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">Target year: {intersectionYear}</div>
                        </motion.div>
                    )}
                    {fireTarget && yearsToFire === null && (
                        <div className="px-4 py-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 whitespace-nowrap">
                            <p className="text-xs text-amber-700 dark:text-amber-400">Target not reached within 15 years</p>
                        </div>
                    )}
                </div>
            </div>
            
            <div ref={chartRef} className="bg-card dark:bg-slate-900 p-4">
                <div className="h-72 relative">
                    <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 50, left: 0, bottom: 0 }}>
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
                        {fireTarget && !isNaN(parseFloat(fireTarget)) && (
                            <ReferenceLine
                                y={parseFloat(fireTarget)}
                                stroke="#9333ea"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                            />
                        )}
                    </AreaChart>
                    </ResponsiveContainer>
                </div>
                    {fireTarget && !isNaN(parseFloat(fireTarget)) && data && data.length > 0 && (() => {
                        const maxValue = Math.max(...data.map(d => d.value));
                        const minValue = Math.min(...data.map(d => d.value));
                        const targetValue = parseFloat(fireTarget);
                        const range = maxValue - minValue;
                        const chartHeight = 288; // h-72 = 18rem = 288px
                        const topMargin = 10;
                        const bottomMargin = 0;
                        const actualChartHeight = chartHeight - topMargin - bottomMargin;
                        const yPercentage = ((maxValue - targetValue) / range);
                        const yPosition = topMargin + (yPercentage * actualChartHeight);
                        
                        return (
                            <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="absolute pointer-events-none"
                                style={{
                                    right: '35px',
                                    top: `${yPosition}px`,
                                    transform: 'translateY(-50%)'
                                }}
                            >
                                <motion.div
                                    animate={{
                                        scale: [1, 1.2, 1],
                                        rotate: [0, 5, -5, 0]
                                    }}
                                    transition={{
                                        duration: 2,
                                        repeat: Infinity,
                                        ease: "easeInOut"
                                    }}
                                >
                                    <Flame className="h-6 w-6 text-orange-500 drop-shadow-lg" fill="currentColor" />
                                </motion.div>
                            </motion.div>
                        );
                    })()}
                <div ref={copyrightRef} style={{ display: 'none' }} className="mt-3 text-xs text-slate-400">Copyright@FinBananas</div>
            </div>
            <p className="mt-4 text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                <span className="font-medium text-slate-500 dark:text-slate-400">Note:</span> 15-year projection is calculated by applying the weighted average expected growth rate of your current assets compounded annually, plus your estimated monthly savings (income minus expenses) accumulated each year. Liabilities are subtracted at each year-end. Past performance is not indicative of future results.
            </p>
        </motion.div>
    );
});

NetWorthChart.displayName = "NetWorthChart";

export default NetWorthChart;