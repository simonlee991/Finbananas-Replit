import React, { useRef } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import html2canvas from "html2canvas";

const AssetLiabilityChart = React.memo(({ totalAssets, totalLiabilities, formatCurrency, assets = [], liabilities = [], baseEquivalents = {} }) => {
    const chartRef = useRef(null);
    const { t } = useLanguage();

    const formatAmount = (value) => {
        const formatted = formatCurrency(value);
        // Remove decimal portion (e.g. .00 or .50)
        return formatted.replace(/\.\d+/, '');
    };

    // Build detailed breakdown with individual items
    const assetData = assets.map(asset => ({
        name: asset.name,
        value: baseEquivalents[`asset_${asset.id}`] || 0,
        type: 'asset'
    }));

    const liabilityData = liabilities.map(liability => ({
        name: liability.name,
        value: baseEquivalents[`liability_${liability.id}`] || 0,
        type: 'liability'
    }));

    const allData = [...assetData, ...liabilityData].filter(item => item.value > 0);
    const total = allData.reduce((sum, item) => sum + item.value, 0);
    const data = allData.map(item => ({
        ...item,
        percentage: total > 0 ? ((item.value / total) * 100).toFixed(1) : '0.0'
    }));

    // Generate colors - green shades for assets, red shades for liabilities
    const assetColors = [
        '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5',
        '#059669', '#047857', '#065f46', '#10b981', '#34d399',
        '#6ee7b7', '#a7f3d0', '#059669', '#047857', '#065f46'
    ];
    const liabilityColors = [
        '#ef4444', '#f87171', '#fca5a5', '#fecaca', '#fee2e2',
        '#dc2626', '#b91c1c', '#991b1b', '#ef4444', '#f87171',
        '#fca5a5', '#fecaca', '#dc2626', '#b91c1c', '#991b1b'
    ];

    const getColorForItem = (index, type) => {
        const colors = type === 'asset' ? assetColors : liabilityColors;
        return colors[index % colors.length];
    };

    const COLORS = data.map((item, index) => {
        const itemsOfType = data.filter(d => d.type === item.type);
        const indexInType = itemsOfType.findIndex(d => d.name === item.name);
        return getColorForItem(indexInType, item.type);
    });

    const copyrightRef = useRef(null);
    const downloadTitleRef = useRef(null);
    const debtRatioRef = useRef(null);

    const handleDownload = async () => {
        if (!chartRef.current) return;

        if (copyrightRef.current) copyrightRef.current.style.display = 'block';
        if (debtRatioRef.current) debtRatioRef.current.style.display = 'none';
        const canvas = await html2canvas(chartRef.current, {
            backgroundColor: "#ffffff",
            scale: 2
        });
        if (copyrightRef.current) copyrightRef.current.style.display = 'none';
        if (debtRatioRef.current) debtRatioRef.current.style.display = '';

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
            className="rounded-2xl bg-card p-6 shadow-sm border border-slate-100 dark:border-slate-800"
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t('dash_networth_composition')}</h3>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="hidden md:inline-flex gap-2"
                >
                    <Download className="h-4 w-4" />
                    {t('dash_download')}
                </Button>
            </div>
            
            {data.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-6">No data found in Net Worth</p>
            )}

            <div ref={chartRef} className="bg-card dark:bg-slate-900 p-2 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-6">
                    <div className="w-full sm:w-72 h-64 sm:h-72 flex-shrink-0">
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
                                   {data.map((entry, index) => (
                                       <Cell key={`cell-${index}`} fill={COLORS[index]} />
                                   ))}
                                </Pie>
                                <Tooltip 
                                   formatter={(value, name, props) => [
                                      `${formatAmount(value)} (${props.payload?.percentage}%)`,
                                      name
                                   ]}
                                    contentStyle={{ 
                                        borderRadius: '12px', 
                                        border: 'none', 
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                        backgroundColor: '#1e293b',
                                        color: '#ffffff'
                                    }}
                                    labelStyle={{ color: '#ffffff' }}
                                    itemStyle={{ color: '#ffffff' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    
                    <div className="flex-1 space-y-4 min-w-0 mt-4 sm:mt-0">
                        <div className="space-y-2">
                            {/* Assets */}
                            {data.filter(i => i.type === 'asset').length > 0 && (
                                <div className="mb-3">
                                    <h4 className="text-xs font-semibold text-emerald-600 mb-2">{t('networth_assets')}</h4>
                                    {data.filter(i => i.type === 'asset').map((item, index) => (
                                        <div key={`asset-${index}`} className="flex items-center justify-between py-1 gap-4">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <div
                                                    className="w-3 h-3 rounded-full flex-shrink-0"
                                                    style={{ backgroundColor: assetColors[index % assetColors.length] }}
                                                />
                                                <span className="text-xs text-slate-700 dark:text-slate-300 break-words">{item.name}</span>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                <div className="text-xs font-medium text-slate-900 dark:text-white whitespace-nowrap">{formatAmount(item.value)}</div>
                                                <div className="text-[10px] text-emerald-500 font-medium">{item.percentage}%</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {/* Liabilities */}
                            {data.filter(i => i.type === 'liability').length > 0 && (
                                <div className="mb-3">
                                    <h4 className="text-xs font-semibold text-rose-600 mb-2">{t('networth_liabilities')}</h4>
                                    {data.filter(i => i.type === 'liability').map((item, index) => (
                                        <div key={`liability-${index}`} className="flex items-center justify-between py-1 gap-4">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <div
                                                    className="w-3 h-3 rounded-full flex-shrink-0"
                                                    style={{ backgroundColor: liabilityColors[index % liabilityColors.length] }}
                                                />
                                                <span className="text-xs text-slate-700 dark:text-slate-300 break-words">{item.name}</span>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                <div className="text-xs font-medium text-slate-900 dark:text-white whitespace-nowrap">{formatAmount(item.value)}</div>
                                                <div className="text-[10px] text-rose-400 font-medium">{item.percentage}%</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                    {t('networth_net_worth')}
                                </span>
                                <span className="text-xl font-bold text-slate-900 dark:text-white">
                                    {formatAmount(totalAssets - totalLiabilities)}
                                </span>
                            </div>
                            <div ref={debtRatioRef} className="mt-2">
                                 <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                     <span>{t('dash_debt_ratio')}</span>
                                     <span className="font-medium">
                                         {totalAssets > 0 ? Math.round((totalLiabilities / totalAssets) * 100) : 0}%
                                     </span>
                                 </div>
                             </div>
                        </div>
                    </div>
                </div>
                <div ref={copyrightRef} style={{ display: 'none' }} className="mt-3 text-xs text-slate-400">Copyright@FinBananas</div>
            </div>
        </motion.div>
    );
});

AssetLiabilityChart.displayName = "AssetLiabilityChart";

export default AssetLiabilityChart;