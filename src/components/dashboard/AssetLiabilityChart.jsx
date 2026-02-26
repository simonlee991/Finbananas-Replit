import React, { useRef } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import html2canvas from "html2canvas";

const AssetLiabilityChart = React.memo(({ totalAssets, totalLiabilities, formatCurrency }) => {
    const chartRef = useRef(null);

    const data = [
        { name: "Assets", value: totalAssets },
        { name: "Liabilities", value: totalLiabilities }
    ];

    const COLORS = ["#10b981", "#ef4444"];

    const handleDownload = async () => {
        if (!chartRef.current) return;

        const canvas = await html2canvas(chartRef.current, {
            backgroundColor: "#ffffff",
            scale: 2
        });

        const link = document.createElement("a");
        link.download = `net-worth-composition-${new Date().toISOString().split('T')[0]}.png`;
        link.href = canvas.toDataURL();
        link.click();
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100"
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-900">Net Worth Composition</h3>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="gap-2"
                >
                    <Download className="h-4 w-4" />
                    Download
                </Button>
            </div>
            
            <div ref={chartRef} className="bg-white p-4">
                <div className="flex items-center gap-6">
                    <div className="w-64 h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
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
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    
                    <div className="flex-1 space-y-4">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div 
                                        className="w-4 h-4 rounded-full" 
                                        style={{ backgroundColor: COLORS[0] }}
                                    />
                                    <span className="text-sm font-medium text-slate-700">
                                        Total Assets
                                    </span>
                                </div>
                                <span className="text-lg font-bold text-emerald-600">
                                    {formatCurrency(totalAssets)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div 
                                        className="w-4 h-4 rounded-full" 
                                        style={{ backgroundColor: COLORS[1] }}
                                    />
                                    <span className="text-sm font-medium text-slate-700">
                                        Total Liabilities
                                    </span>
                                </div>
                                <span className="text-lg font-bold text-rose-600">
                                    {formatCurrency(totalLiabilities)}
                                </span>
                            </div>
                        </div>
                        
                        <div className="pt-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-700">
                                    Net Worth
                                </span>
                                <span className="text-xl font-bold text-slate-900">
                                    {formatCurrency(totalAssets - totalLiabilities)}
                                </span>
                            </div>
                            <div className="mt-2">
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <span>Debt-to-Asset Ratio:</span>
                                    <span className="font-medium">
                                        {totalAssets > 0 ? ((totalLiabilities / totalAssets) * 100).toFixed(1) : 0}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
});

AssetLiabilityChart.displayName = "AssetLiabilityChart";

export default AssetLiabilityChart;