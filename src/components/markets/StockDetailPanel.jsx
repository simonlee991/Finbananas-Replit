import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Star, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import AddToMyStocksModal from "./AddToMyStocksModal";
import LoginPromptDialog from "@/components/ui/LoginPromptDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from "framer-motion";
import {
    LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { format } from "date-fns";

const RANGES = ["1d", "1w", "1mo", "3mo", "1y", "5y"];
const DISMISS_THRESHOLD = 120; // px dragged down to dismiss

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm shadow-lg">
        <div className="text-slate-500 text-xs mb-1">{label}</div>
        <div className="font-semibold text-slate-800">{payload[0]?.value?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</div>
        </div>
    );
}

export default function StockDetailPanel({ symbol, name, isBookmarked, onToggleBookmark, onClose, user, isIndex = false }) {
    const [range, setRange] = useState("1d");
    const [chartData, setChartData] = useState(null);
    const [loadingChart, setLoadingChart] = useState(false);
    const [aiDescription, setAiDescription] = useState(null);
    const [aiLinks, setAiLinks] = useState([]);
    const [loadingAi, setLoadingAi] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const panelRef = useRef(null);

    // Motion value for drag offset (y)
    const y = useMotionValue(0);
    // Fade backdrop as panel is dragged down
    const backdropOpacity = useTransform(y, [0, DISMISS_THRESHOLD * 2], [1, 0]);

    // Touch drag state
    const dragStartY = useRef(null);
    const isDragging = useRef(false);

    // Scroll panel to top when symbol changes; fetch AI description + links
    useEffect(() => {
        if (panelRef.current) panelRef.current.scrollTop = 0;
        y.set(0);
        setAiDescription(null);
        setLoadingAi(true);
        base44.integrations.Core.InvokeLLM({
            prompt: `For ticker symbol "${symbol}" (${name}), return a JSON object with:
1. "description": A 40-word or fewer one-paragraph description (what it does, industry, why investors watch it)
2. "links": An array of relevant reference links. For ETFs include the prospectus link. For stocks include investor relations or SEC filing links (10-K or annual report). Each link object should have "label" (display text) and "url" (full URL). Return empty array if no links found.
Return only valid JSON, no other text.`,
            response_json_schema: {
                type: "object",
                properties: {
                    description: { type: "string" },
                    links: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                label: { type: "string" },
                                url: { type: "string" }
                            }
                        }
                    }
                }
            }
        }).then(res => {
            setAiDescription(res?.description || null);
            setAiLinks(res?.links || []);
        }).catch(() => {
            setAiDescription(null);
            setAiLinks([]);
        })
          .finally(() => setLoadingAi(false));
    }, [symbol]);

    const handleTouchStart = (e) => {
        // Only initiate drag when panel is scrolled to the top
        if (panelRef.current?.scrollTop === 0) {
            dragStartY.current = e.touches[0].clientY;
            isDragging.current = false;
        } else {
            dragStartY.current = null;
        }
    };

    const handleTouchMove = (e) => {
        if (dragStartY.current == null) return;
        const delta = e.touches[0].clientY - dragStartY.current;
        if (delta > 5) isDragging.current = true;
        if (isDragging.current) {
            // Allow dragging down freely, resist dragging up
            const clamped = delta < 0 ? delta * 0.2 : delta;
            y.set(clamped);
        }
    };

    const handleTouchEnd = () => {
        if (dragStartY.current == null) return;
        dragStartY.current = null;
        if (y.get() >= DISMISS_THRESHOLD) {
            // Animate out then close
            animate(y, window.innerHeight, { duration: 0.25, ease: "easeIn" }).then(onClose);
        } else {
            // Snap back
            animate(y, 0, { type: "spring", stiffness: 400, damping: 30 });
        }
        isDragging.current = false;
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

    const first = points[0]?.close;
    const last = points[points.length - 1]?.close;
    const use1dQuote = range === "1d" && quote.regularMarketChangePercent != null;
    const periodChangePercent = use1dQuote
        ? quote.regularMarketChangePercent
        : (first != null && last != null ? ((last - first) / first) * 100 : null);
    const isUp = use1dQuote ? quote.regularMarketChangePercent >= 0 : (last != null && first != null ? last >= first : true);

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none">
            {/* Dimmed backdrop — fades as panel is dragged down */}
            <motion.div
                className="absolute inset-0 bg-black/40 pointer-events-auto"
                style={{ opacity: backdropOpacity }}
                onClick={onClose}
            />

            {/* Panel — slides up on enter, follows finger on drag */}
            <motion.div
                ref={panelRef}
                className="relative bg-white w-full sm:max-w-2xl rounded-t-2xl h-[92vh] overflow-y-auto flex flex-col pointer-events-auto"
                style={{ y }}
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", stiffness: 350, damping: 35 }}
                onClick={e => e.stopPropagation()}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {/* Drag handle */}
                <div className="flex justify-center pt-3 pb-1 shrink-0">
                    <div className="w-10 h-1 rounded-full bg-slate-300" />
                </div>

                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-start justify-between z-10 shrink-0">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold text-slate-900">{symbol}</h2>
                            {!isIndex && user && (
                                <button onClick={() => setShowAddModal(true)} className="p-1" title="Add to My Stocks">
                                    <PlusCircle className="h-5 w-5 text-blue-400 hover:text-blue-600" />
                                </button>
                            )}
                            {user && (
                                <button onClick={onToggleBookmark} className="p-1">
                                    <Star className={`h-5 w-5 ${isBookmarked ? "fill-amber-400 text-amber-400" : "text-slate-300 hover:text-amber-400"}`} />
                                </button>
                            )}
                        </div>
                        <p className="text-sm text-slate-500">{name}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            {loadingChart || meta.regularMarketPrice == null ? (
                                <>
                                    <Skeleton className="h-8 w-28 mb-1 ml-auto" />
                                    <Skeleton className="h-4 w-20 ml-auto" />
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold text-slate-900">
                                        {meta.regularMarketPrice?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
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

                    {/* Chart */}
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

                    {/* Key stats */}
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
                                { label: "Open", value: quote.regularMarketOpen?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) },
                                { label: "Prev Close", value: quote.regularMarketPreviousClose?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) },
                                { label: "Day High", value: quote.regularMarketDayHigh?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) },
                                { label: "Day Low", value: quote.regularMarketDayLow?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) },
                                { label: "52W High", value: quote.fiftyTwoWeekHigh?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) },
                                { label: "52W Low", value: quote.fiftyTwoWeekLow?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) },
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

                    {/* AI Description + Links */}
                    {loadingAi ? (
                        <div className="space-y-2">
                            <div className="space-y-1.5">
                                <Skeleton className="h-3 w-full rounded" />
                                <Skeleton className="h-3 w-5/6 rounded" />
                            </div>
                            <Skeleton className="h-8 w-32 rounded" />
                        </div>
                    ) : aiDescription ? (
                        <div className="space-y-3">
                            <div className="flex items-start gap-2">
                                <span className="text-xs font-semibold text-emerald-600 shrink-0 mt-0.5">AI</span>
                                <p className="text-sm text-slate-500 leading-relaxed">{aiDescription}</p>
                            </div>
                            {aiLinks.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {aiLinks.map((link, idx) => (
                                        <a
                                            key={idx}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-md transition-colors"
                                        >
                                            {link.label} ↗
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : null}
                </div>
            </motion.div>
            {showAddModal && (
                <AddToMyStocksModal
                    symbol={symbol}
                    name={name}
                    onClose={() => setShowAddModal(false)}
                />
            )}
            <LoginPromptDialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt} />
        </div>,
        document.body
    );
}