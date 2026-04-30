import React, { useEffect, useState } from "react";
import { Star, TrendingUp, TrendingDown } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";

export default function FavoritesList({ bookmarks, onToggleBookmark, onSelectSymbol }) {
    const [quotes, setQuotes] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!bookmarks.length) return;
        setLoading(true);
        base44.functions.invoke("getMarketData", {
            action: "quote",
            symbols: bookmarks.map(b => b.symbol)
        }).then(res => {
            const map = {};
            (res.data?.quotes || []).forEach(q => { map[q.symbol] = q; });
            setQuotes(map);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [bookmarks.map(b => b.symbol).join(",")]);

    if (!bookmarks.length) {
        return (
            <div className="text-center py-8 text-slate-400 text-sm">
                <Star className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                No favourites yet. Bookmark stocks from the search or indices above.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {bookmarks.map((b) => {
                const q = quotes[b.symbol];
                const up = q ? q.regularMarketChangePercent >= 0 : null;
                return (
                    <div
                        key={b.symbol}
                        className="flex items-center justify-between bg-white border border-slate-100 rounded-xl px-4 py-3 hover:shadow-md transition-all cursor-pointer group"
                        onClick={() => onSelectSymbol(b.symbol, b.name)}
                    >
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-800">{b.symbol}</span>
                                {loading && !q && <Skeleton className="h-4 w-16" />}
                                {q && (
                                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${up ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                                        {up ? "+" : ""}{q.regularMarketChangePercent?.toFixed(2)}%
                                    </span>
                                )}
                            </div>
                            <div className="text-xs text-slate-500 truncate">{b.name}</div>
                            {q && (
                                <div className="text-sm font-bold text-slate-900 mt-0.5">
                                    {q.regularMarketPrice?.toLocaleString(undefined, { maximumFractionDigits: 2 })} {q.currency}
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-1">
                            {q && (up ? <TrendingUp className="h-4 w-4 text-emerald-500" /> : <TrendingDown className="h-4 w-4 text-rose-500" />)}
                            <button
                                onClick={(e) => { e.stopPropagation(); onToggleBookmark(b); }}
                                className="ml-1 p-1 text-amber-400 hover:text-slate-400 transition-colors"
                            >
                                <Star className="h-4 w-4 fill-amber-400" />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}