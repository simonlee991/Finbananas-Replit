import React, { useState, useEffect } from "react";
import { X, ExternalLink, TrendingUp, TrendingDown, Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";
import {
    LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { format } from "date-fns";

const RANGES = ["1d", "1w", "1mo", "3mo", "1y", "5y"];

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm shadow-lg">
            <div className="text-slate-500 text-xs mb-1">{label}</div>
            <div className="font-semibold text-slate-800">{payload[0]?.value?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
        </div>
    );
}

export default function StockDetailPanel({ symbol, name, isBookmarked, onToggleBookmark, onClose }) {
    const [range, setRange] = useState("1mo");
    const [chartData, setChartData] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [loadingChart, setLoadingChart] = useState(false);
    const [loadingAnalysis, setLoadingAnalysis] = useState(false);

    useEffect(() => {
        setLoadingChart(true);
        setChartData(null);
        base44.functions.invoke("getMarketData", { action: "chart", symbol, range }).then(res => {
            setChartData(res.data);
            setLoadingChart(false);
        }).catch(() => setLoadingChart(false));
    }, [symbol, range]);

    useEffect(() => {
        setLoadingAnalysis(true);
        setAnalysis(null);
        base44.functions.invoke("getMarketData", { action: "analysis", symbol }).then(res => {
            setAnalysis(res.data);
            setLoadingAnalysis(false);
        }).catch(() => setLoadingAnalysis(false));
    }, [symbol]);

    const points = (chartData?.points || []).map(p => ({
        ...p,
        label: (() => {
            try {
                const d = new Date(p.date);
                if (range === "1d") return format(d, "HH:mm");
                if (range === "1w") return format(d, "EEE HH:mm");
                if (range === "1y" || range === "5y") return format(d, "MMM yy");
                return format(d, "dd MMM");
            } catch { return p.date; }
        })()
    }));

    const first = points[0]?.close;
    const last = points[points.length - 1]?.close;
    const isUp = last != null && first != null ? last >= first : true;
    const meta = chartData?.meta || {};
    const quote = analysis?.quote || {};

    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
            <div
                className="bg-white w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-start justify-between z-10">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold text-slate-900">{symbol}</h2>
                            <button onClick={onToggleBookmark} className="p-1">
                                <Star className={`h-5 w-5 ${isBookmarked ? "fill-amber-400 text-amber-400" : "text-slate-300 hover:text-amber-400"}`} />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500">{name}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {meta.regularMarketPrice != null && (
                            <div className="text-right">
                                <div className="text-2xl font-bold text-slate-900">
                                    {meta.regularMarketPrice?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                    <span className="text-sm font-normal text-slate-500 ml-1">{meta.currency}</span>
                                </div>
                                {first != null && last != null && (
                                    <div className={`text-sm font-medium ${isUp ? "text-emerald-600" : "text-rose-600"}`}>
                                        {isUp ? "▲" : "▼"} {Math.abs(((last - first) / first) * 100).toFixed(2)}% this period
                                    </div>
                                )}
                            </div>
                        )}
                        <Button variant="ghost" size="icon" onClick={onClose}><X className="h-5 w-5" /></Button>
                    </div>
                </div>

                <div className="px-5 py-4 space-y-5">
                    {/* Range selector */}
                    <div className="flex gap-1">
                        {RANGES.map(r => (
                            <button
                                key={r}
                                onClick={() => setRange(r)}
                                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                                    range === r ? "bg-primary text-primary-foreground" : "text-slate-500 hover:bg-slate-100"
                                }`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>

                    {/* Chart */}
                    {loadingChart ? (
                        <Skeleton className="h-48 w-full rounded-xl" />
                    ) : points.length > 0 ? (
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={points}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} interval="preserveStartEnd" />
                                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: "#94a3b8" }} width={60} tickFormatter={v => v.toLocaleString(undefined, { maximumFractionDigits: 0 })} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Line
                                        type="monotone"
                                        dataKey="close"
                                        stroke={isUp ? "#10b981" : "#f43f5e"}
                                        strokeWidth={2}
                                        dot={false}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No chart data available</div>
                    )}

                    {/* Key stats */}
                    {quote.regularMarketPrice && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                                { label: "Open", value: quote.regularMarketOpen?.toLocaleString(undefined, { maximumFractionDigits: 2 }) },
                                { label: "Prev Close", value: quote.regularMarketPreviousClose?.toLocaleString(undefined, { maximumFractionDigits: 2 }) },
                                { label: "Day High", value: quote.regularMarketDayHigh?.toLocaleString(undefined, { maximumFractionDigits: 2 }) },
                                { label: "Day Low", value: quote.regularMarketDayLow?.toLocaleString(undefined, { maximumFractionDigits: 2 }) },
                                { label: "52W High", value: quote.fiftyTwoWeekHigh?.toLocaleString(undefined, { maximumFractionDigits: 2 }) },
                                { label: "52W Low", value: quote.fiftyTwoWeekLow?.toLocaleString(undefined, { maximumFractionDigits: 2 }) },
                                { label: "Market Cap", value: quote.marketCap ? `${(quote.marketCap / 1e9).toFixed(1)}B` : null },
                                { label: "Volume", value: quote.regularMarketVolume?.toLocaleString() },
                            ].filter(s => s.value).map(stat => (
                                <div key={stat.label} className="bg-slate-50 rounded-xl px-3 py-2">
                                    <div className="text-xs text-slate-500 mb-0.5">{stat.label}</div>
                                    <div className="font-semibold text-slate-800 text-sm">{stat.value}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* AI Analysis */}
                    <div>
                        <h3 className="font-semibold text-slate-800 mb-2">AI Analysis</h3>
                        {loadingAnalysis ? (
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                                <Skeleton className="h-4 w-4/6" />
                            </div>
                        ) : (
                            <p className="text-sm text-slate-600 leading-relaxed">{analysis?.analysis || "Analysis unavailable."}</p>
                        )}
                    </div>

                    {/* Financial report links */}
                    {analysis?.links && (
                        <div>
                            <h3 className="font-semibold text-slate-800 mb-2">Financial Reports & Research</h3>
                            <div className="flex flex-wrap gap-2">
                                {analysis.links.map(link => (
                                    <a
                                        key={link.label}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm text-slate-700 font-medium transition-colors"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5" />
                                        {link.label}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}