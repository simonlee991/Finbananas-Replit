import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TrendingUp, TrendingDown, Trash2, Briefcase, Pencil, Check, X, Plus } from "lucide-react";
import AddToMyStocksModal from "./AddToMyStocksModal";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { getExchangeRates, formatCurrency } from "@/components/utils/CurrencyConverter";
import AnimatedNumber from "@/components/utils/AnimatedNumber";

export default function MyStocksList({ onSelectSymbol }) {
    const [quotes, setQuotes] = useState({});
    const [loadingQuotes, setLoadingQuotes] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editQty, setEditQty] = useState("");
    const [editAvgCost, setEditAvgCost] = useState("");
    const [fxRates, setFxRates] = useState(null);
    const { baseCurrency } = useBaseCurrency();
    const queryClient = useQueryClient();

    const { data: holdings = [], isLoading } = useQuery({
        queryKey: ["stockHoldings"],
        queryFn: () => base44.entities.StockHolding.list(),
    });

    // Fetch exchange rates
    useEffect(() => {
        getExchangeRates().then(setFxRates).catch(() => {});
    }, []);

    // Helper: convert amount from stockCurrency to baseCurrency
    const convert = (amount, fromCurrency) => {
        if (!fxRates || !fromCurrency || !baseCurrency) return amount;
        if (fromCurrency === baseCurrency) return amount;
        const amountInUSD = amount / (fxRates[fromCurrency] || 1);
        return amountInUSD * (fxRates[baseCurrency] || 1);
    };

    // Fetch live quotes for all holdings
    useEffect(() => {
        if (!holdings.length) return;
        setLoadingQuotes(true);
        base44.functions.invoke("getMarketData", {
            action: "quote",
            symbols: holdings.map(h => h.symbol),
        }).then(res => {
            const map = {};
            (res.data?.quotes || []).forEach(q => { map[q.symbol] = q; });
            setQuotes(map);
            setLoadingQuotes(false);
        }).catch(() => setLoadingQuotes(false));
    }, [holdings.map(h => h.symbol).join(",")]);

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.StockHolding.update(id, data),
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: ["stockHoldings"] });
            const previous = queryClient.getQueryData(["stockHoldings"]);
            queryClient.setQueryData(["stockHoldings"], old =>
                (old || []).map(h => h.id === id ? { ...h, ...data } : h)
            );
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(["stockHoldings"], ctx.previous),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["stockHoldings"] });
            setEditingId(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.StockHolding.delete(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ["stockHoldings"] });
            const previous = queryClient.getQueryData(["stockHoldings"]);
            queryClient.setQueryData(["stockHoldings"], old => (old || []).filter(h => h.id !== id));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(["stockHoldings"], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["stockHoldings"] }),
    });

    const handleEdit = (h) => {
        setEditingId(h.id);
        setEditQty(String(h.quantity));
        setEditAvgCost(h.avg_cost != null ? String(h.avg_cost) : "");
    };

    const handleSaveEdit = (id) => {
        updateMutation.mutate({ id, data: {
            quantity: Number(editQty),
            avg_cost: editAvgCost ? Number(editAvgCost) : undefined,
        }});
    };

    // Only compute totals when both quotes AND fx rates are ready
    const ratesReady = !!fxRates;
    const quotesReady = !loadingQuotes && Object.keys(quotes).length > 0;
    const dataReady = ratesReady && quotesReady;

    // Compute portfolio totals (converted to base currency)
    const totalValue = dataReady ? holdings.reduce((sum, h) => {
        const q = quotes[h.symbol];
        if (!q) return sum;
        const val = q.regularMarketPrice * h.quantity;
        return sum + convert(val, q.currency || h.currency || "USD");
    }, 0) : null;

    const totalCost = dataReady ? holdings.reduce((sum, h) => {
        if (h.avg_cost == null) return sum;
        const q = quotes[h.symbol];
        const stockCurrency = q?.currency || h.currency || "USD";
        return sum + convert(h.avg_cost * h.quantity, stockCurrency);
    }, 0) : null;

    const hasAnyCost = holdings.some(h => h.avg_cost != null);
    const gainLoss = totalValue != null && totalCost != null ? totalValue - totalCost : null;
    const gainLossPct = gainLoss != null && totalCost > 0 ? (gainLoss / totalCost) * 100 : null;

    return (
        <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-blue-500" />
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">My Stocks</h3>
                    <span className="text-xs text-slate-400">({holdings.length})</span>
                </div>
            </div>

            {/* Portfolio summary */}
            {holdings.length > 0 && (
                <div className={`grid grid-cols-1 gap-4 mb-4 ${hasAnyCost ? "md:grid-cols-3" : "md:grid-cols-1 max-w-xs"}`}>
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 md:p-4">
                        <p className="text-xs md:text-sm text-blue-600 font-medium truncate">Total Market Value ({baseCurrency})</p>
                        <p className="text-base md:text-2xl font-bold text-blue-700 truncate">
                            {!dataReady ? <Skeleton className="h-7 w-32 mt-1" /> : totalValue > 0 ? <AnimatedNumber value={totalValue} formatter={(v) => formatCurrency(v, baseCurrency)} /> : "—"}
                        </p>
                    </div>
                    {hasAnyCost && (
                        <>
                            <div className="bg-white border border-slate-100 rounded-xl p-3 md:p-4">
                                <p className="text-xs md:text-sm text-slate-600 font-medium truncate">Total Cost Basis ({baseCurrency})</p>
                                <p className="text-base md:text-2xl font-bold text-slate-700 truncate">
                                    {!dataReady ? <Skeleton className="h-7 w-32 mt-1" /> : <AnimatedNumber value={totalCost} formatter={(v) => formatCurrency(v, baseCurrency)} />}
                                </p>
                            </div>
                            <div className={`border rounded-xl p-3 md:p-4 ${!dataReady || gainLoss >= 0 ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"}`}>
                                <p className={`text-xs md:text-sm font-medium truncate ${!dataReady || gainLoss >= 0 ? "text-emerald-600" : "text-rose-600"}`}>Unrealised P&L ({baseCurrency})</p>
                                <p className={`text-base md:text-2xl font-bold truncate ${!dataReady || gainLoss >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                                    {!dataReady ? <Skeleton className="h-7 w-32 mt-1" /> : (
                                        <>
                                            {gainLoss >= 0 ? "+" : ""}<AnimatedNumber value={gainLoss} formatter={(v) => formatCurrency(v, baseCurrency)} />
                                            {gainLossPct != null && <span className="text-xs md:text-sm font-medium ml-1">({gainLoss >= 0 ? "+" : ""}{gainLossPct.toFixed(2)}%)</span>}
                                        </>
                                    )}
                                </p>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Holdings list */}
            {isLoading ? (
                <div className="space-y-2">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
            ) : holdings.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                    <Briefcase className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                    No stocks tracked yet. Add your holdings above.
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {holdings.map(h => {
                        const q = quotes[h.symbol];
                        const stockCurrency = q?.currency || h.currency || "USD";
                        const up = q ? q.regularMarketChangePercent >= 0 : null;
                        const marketVal = (q && dataReady) ? convert(q.regularMarketPrice * h.quantity, stockCurrency) : null;
                        const costBasis = (h.avg_cost != null && dataReady) ? convert(h.avg_cost * h.quantity, stockCurrency) : null;
                        const pl = marketVal != null && costBasis != null ? marketVal - costBasis : null;
                        const plPct = pl != null && costBasis > 0 ? (pl / costBasis) * 100 : null;
                        const isEditing = editingId === h.id;

                        return (
                            <div key={h.id} className="bg-white border border-slate-100 rounded-xl px-4 py-3 hover:shadow-md transition-all">
                                <div className="flex items-start justify-between">
                                    <div
                                        className="flex-1 min-w-0 cursor-pointer"
                                        onClick={() => !isEditing && onSelectSymbol(h.symbol, h.name)}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-slate-800">{h.symbol}</span>
                                            {loadingQuotes && !q && <Skeleton className="h-4 w-12" />}
                                            {q && (
                                                <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${up ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                                                    {up ? "+" : ""}{q.regularMarketChangePercent?.toFixed(2)}%
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-slate-500 truncate">{h.name}</div>
                                    </div>
                                    <div className="flex items-center gap-1 ml-2">
                                        {!isEditing && (
                                            <>
                                                <button onClick={() => handleEdit(h)} aria-label={`Edit ${h.symbol}`} className="p-1 text-slate-400 hover:text-slate-700 transition-colors">
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button onClick={() => deleteMutation.mutate(h.id)} aria-label={`Delete ${h.symbol}`} className="p-1 text-slate-400 hover:text-rose-500 transition-colors">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </>
                                        )}
                                        {isEditing && (
                                            <>
                                                <button onClick={() => handleSaveEdit(h.id)} aria-label="Save changes" className="p-1 text-emerald-600 hover:text-emerald-700">
                                                    <Check className="h-3.5 w-3.5" />
                                                </button>
                                                <button onClick={() => setEditingId(null)} aria-label="Cancel edit" className="p-1 text-slate-400 hover:text-slate-700">
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {isEditing ? (
                                    <div className="mt-2 flex gap-2">
                                        <div className="flex-1">
                                            <label className="text-xs text-slate-400">Qty</label>
                                            <Input type="number" value={editQty} onChange={e => setEditQty(e.target.value)} className="h-7 text-xs mt-0.5" min="0" />
                                        </div>
                                        <div className="flex-1">
                                            <label className="text-xs text-slate-400">Avg Cost</label>
                                            <Input type="number" value={editAvgCost} onChange={e => setEditAvgCost(e.target.value)} className="h-7 text-xs mt-0.5" min="0" />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-2 space-y-1.5">
                                        <div className="flex items-end justify-between">
                                            <div>
                                                <div className="text-xs text-slate-400">{h.quantity} shares{h.avg_cost != null ? ` @ ${Number(h.avg_cost).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}` : ""}</div>
                                                {q && (
                                                    <div className="text-sm font-bold text-slate-900">
                                                        {q.regularMarketPrice?.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })} {q.currency}
                                                    </div>
                                                )}
                                            </div>
                                            {marketVal != null && (
                                                <div className="text-sm font-semibold text-slate-700">
                                                    {formatCurrency(marketVal, baseCurrency)}
                                                </div>
                                            )}
                                        </div>
                                        {pl != null && (
                                            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${pl >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                                                {pl >= 0
                                                    ? <TrendingUp className="h-3.5 w-3.5" />
                                                    : <TrendingDown className="h-3.5 w-3.5" />
                                                }
                                                {pl >= 0 ? "+" : ""}{formatCurrency(pl, baseCurrency)}
                                                {plPct != null && <span className="opacity-70 ml-0.5">({pl >= 0 ? "+" : ""}{plPct.toFixed(1)}%)</span>}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}