import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, TrendingUp, TrendingDown, Star } from "lucide-react";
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
    const [range, setRange] = useState("1d");
    const [chartData, setChartData] = useState(null);
    const [loadingChart, setLoadingChart] = useState(false);
    const panelRef = useRef(null);
    const dragStartY = useRef(null);

    // Scroll panel to top when symbol changes
    useEffect(() => {
        if (panelRef.current) {
            panelRef.current.scrollTop = 0;
        }
    }, [symbol]);

    // Swipe-down-to-close: only trigger if panel is scrolled to top
    const handleTouchStart = (e) => {
        if (panelRef.current?.scrollTop === 0) {
            dragStartY.current = e.touches[0].clientY;
        } else {
            dragStartY.current = null;
        }
    };
    const handleTouchEnd = (e) => {
        if (dragStartY.current == null) return;
        const delta = e.changedTouches[0].clientY - dragStartY.current;
        if (delta > 60) onClose();
        dragStartY.current = null;
    };

    useEffect(() => {
        setLoadingChart(true);
        setChartData(null);
        base44.functions.invoke("getMarketData", { action: "chart", symbol, range }).then(res => {
            setChartData(res.data);
            setLoadingChart(false);
        }).catch(() => setLoadingChart(false));
    }, [symbol, range]);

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

    const meta = chartData?.meta || {};
    const quote = chartData?.quote || meta;

    // For 1d range, use the official regularMarketChangePercent from the quote (same as index cards)
    // For other ranges, compute from chart points
    const first = points[0]?.close;
    const last = points[points.length - 1]?.close;
    const use1dQuote = range === "1d" && quote.regularMarketChangePercent != null;
    const periodChangePercent = use1dQuote
        ? quote.regularMarketChangePercent
        : (first != null && last != null ? ((last - first) / first) * 100 : null);
    const isUp = use1dQuote ? quote.regularMarketChangePercent >= 0 : (last != null && first != null ? last >= first : true);

    return createPortal(
        <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none" style={{ top: 'calc(env(safe-area-inset-top) + 56px)' }}>
            {/* dim only the area behind the panel, not the header */}
            <div className="absolute inset-0 bg-black/30 pointer-events-auto" onClick={onClose} />
            <div
                ref={panelRef}
                className="relative bg-white w-full sm:max-w-2xl rounded-t-2xl h-full overflow-y-auto flex flex-col pointer-events-auto"
                onClick={e => e.stopPropagation()}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {/* drag handle */}
                <div className="flex justify-center pt-3 pb-1 shrink-0">
                    <div className="w-10 h-1 rounded-full bg-slate-300" />
                </div>
                {/* Header — always same height */}
                <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-start justify-between z-10 shrink-0">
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
                        {/* Price block — always reserve space */}
                        <div className="text-right">
                            {loadingChart || meta.regularMarketPrice == null ? (
                                <>
                                    <Skeleton className="h-8 w-28 mb-1 ml-auto" />
                                    <Skeleton className="h-4 w-20 ml-auto" />
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold text-slate-900">
                                        {meta.regularMarketPrice?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                        <span className="text-sm font-normal text-slate-500 ml-1">{meta.currency}</span>
                                    </div>
                                    {periodChangePercent != null && (
                                        <div className={`text-sm font-medium ${isUp ? "text-emerald-600" : "text-rose-600"}`}>
                                            {isUp ? "▲" : "▼"} {Math.abs(periodChangePercent).toFixed(2)}% {range === "1d" ? "today" : "this period"}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                        <Button variant="ghost" size="icon" onClick={onClose}><X className="h-5 w-5" /></Button>
                    </div>
                </div>

                <div className="px-5 py-4 space-y-5 flex-1">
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

                    {/* Chart — fixed height always */}
                    <div className="h-48">
                        {loadingChart ? (
                            <Skeleton className="h-48 w-full rounded-xl" />
                        ) : points.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={points}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} interval="preserveStartEnd" />
                                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: "#94a3b8" }} width={60} tickFormatter={v => v.toLocaleString(undefined, { maximumFractionDigits: 0 })} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Line type="monotone" dataKey="close" stroke={isUp ? "#10b981" : "#f43f5e"} strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 text-sm">No chart data available</div>
                        )}
                    </div>

                    {/* Key stats — always reserve space for 8 cells */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {loadingChart ? (
                            Array.from({ length: 8 }).map((_, i) => (
                                <div key={i} className="bg-slate-50 rounded-xl px-3 py-2">
                                    <Skeleton className="h-3 w-16 mb-1.5" />
                                    <Skeleton className="h-4 w-20" />
                                </div>
                            ))
                        ) : (
                            [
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
                            ))
                        )}
                    </div>

                    {/* Description */}
                    {loadingChart ? (
                        <Skeleton className="h-4 w-3/4 rounded" />
                    ) : (meta.longName || meta.shortName) ? (
                        <p className="text-sm text-slate-500 leading-relaxed">
                            {meta.longName || meta.shortName} — traded on {meta.exchangeName || meta.fullExchangeName || "exchange"}{meta.currency ? ` in ${meta.currency}` : ""}.
                        </p>
                    ) : null}
                </div>
            </div>
        </div>,
        document.body
    );
}