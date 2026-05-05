import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AnimatedNumber from "@/components/utils/AnimatedNumber";

// Signature landmark per region (Unsplash). Symbol-level overrides take priority.
const SYMBOL_LANDMARKS = {
    "^GSPC":  "https://images.unsplash.com/photo-1490644658840-3f2e3f8c5625?w=300&q=60", // Empire State / NYC skyline — S&P 500
    "^DJI":   "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=300&q=60", // Wall Street / NYSE — Dow Jones
    "^IXIC":  "https://images.unsplash.com/photo-1519999482648-25049ddd37b1?w=300&q=60", // Golden Gate / Silicon Valley — NASDAQ
};

const LANDMARKS = {
    "UK":        "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=300&q=60",
    "Japan":     "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=300&q=60",
    "HK":        "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=300&q=60",
    "Singapore": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=300&q=60",
    "Malaysia":  "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=300&q=60",
    "Australia": "https://images.unsplash.com/photo-1523428096881-5bd79d043006?w=300&q=60",
    "Germany":   "https://images.unsplash.com/photo-1560969184-10fe8719e047?w=300&q=60",
};

export default function MarketIndices({ indices, isLoading, onSelectSymbol }) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
                {Array.from({ length: 10 }).map((_, i) => (
                    <Skeleton key={i} className="h-20 rounded-xl" />
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
            {indices.map((idx) => {
                const up = idx.changePercent >= 0;
                return (
                    <button
                        key={idx.symbol}
                        onClick={() => onSelectSymbol(idx.symbol, idx.name)}
                        className={`relative overflow-hidden text-left p-3 rounded-xl border transition-all hover:shadow-md ${
                            up
                                ? "bg-emerald-50 border-emerald-100 hover:border-emerald-300"
                                : "bg-rose-50 border-rose-100 hover:border-rose-300"
                        }`}
                    >
                        {/* Landmark background */}
                        {(SYMBOL_LANDMARKS[idx.symbol] || LANDMARKS[idx.region]) && (
                            <div
                                className="absolute inset-0 bg-no-repeat bg-bottom bg-cover"
                                style={{
                                    backgroundImage: `url(${SYMBOL_LANDMARKS[idx.symbol] || LANDMARKS[idx.region]})`,
                                    opacity: 0.22,
                                }}
                            />
                        )}
                        {/* Content */}
                        <div className="relative z-10">
                            <div className="text-xs font-medium text-slate-500 mb-1">{idx.region}</div>
                            <div className="font-semibold text-slate-800 text-sm leading-tight mb-1">{idx.name}</div>
                            <div className="font-bold text-slate-900 text-base">
                                {idx.price != null
                                    ? <AnimatedNumber value={idx.price} formatter={(v) => v.toLocaleString(undefined, { maximumFractionDigits: 2 })} />
                                    : "—"}
                            </div>
                            <div className={`flex items-center gap-1 text-xs font-medium mt-0.5 ${up ? "text-emerald-600" : "text-rose-600"}`}>
                                {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                {idx.changePercent != null ? `${up ? "+" : ""}${idx.changePercent.toFixed(2)}%` : "—"}
                            </div>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}