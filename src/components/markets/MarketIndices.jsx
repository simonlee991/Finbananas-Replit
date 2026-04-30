import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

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
                        className={`text-left p-3 rounded-xl border transition-all hover:shadow-md ${
                            up
                                ? "bg-emerald-50 border-emerald-100 hover:border-emerald-300"
                                : "bg-rose-50 border-rose-100 hover:border-rose-300"
                        }`}
                    >
                        <div className="text-xs font-medium text-slate-500 mb-1">{idx.region}</div>
                        <div className="font-semibold text-slate-800 text-sm leading-tight mb-1">{idx.name}</div>
                        <div className="font-bold text-slate-900 text-base">
                            {idx.price != null ? idx.price.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}
                        </div>
                        <div className={`flex items-center gap-1 text-xs font-medium mt-0.5 ${up ? "text-emerald-600" : "text-rose-600"}`}>
                            {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {idx.changePercent != null ? `${up ? "+" : ""}${idx.changePercent.toFixed(2)}%` : "—"}
                        </div>
                    </button>
                );
            })}
        </div>
    );
}