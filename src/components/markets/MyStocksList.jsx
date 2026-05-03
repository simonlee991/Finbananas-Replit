import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TrendingUp, TrendingDown, Plus, Trash2, Briefcase, Pencil, Check, X } from "lucide-react";
import StockSearch from "./StockSearch";

export default function MyStocksList({ onSelectSymbol }) {
    const [quotes, setQuotes] = useState({});
    const [loadingQuotes, setLoadingQuotes] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [addSymbol, setAddSymbol] = useState("");
    const [addName, setAddName] = useState("");
    const [addQty, setAddQty] = useState("");
    const [addAvgCost, setAddAvgCost] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editQty, setEditQty] = useState("");
    const [editAvgCost, setEditAvgCost] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: holdings = [], isLoading } = useQuery({
        queryKey: ["stockHoldings"],
        queryFn: () => base44.entities.StockHolding.list(),
    });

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

    const addMutation = useMutation({
        mutationFn: (data) => base44.entities.StockHolding.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["stockHoldings"] });
            setShowAddForm(false);
            setAddSymbol(""); setAddName(""); setAddQty(""); setAddAvgCost("");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.StockHolding.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["stockHoldings"] });
            setEditingId(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.StockHolding.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["stockHoldings"] }),
    });

    const handleAdd = () => {
        if (!addSymbol || !addQty || isNaN(Number(addQty)) || Number(addQty) <= 0) return;
        addMutation.mutate({
            symbol: addSymbol.toUpperCase(),
            name: addName || addSymbol.toUpperCase(),
            quantity: Number(addQty),
            avg_cost: addAvgCost ? Number(addAvgCost) : undefined,
        });
    };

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

    // Compute portfolio totals
    const totalValue = holdings.reduce((sum, h) => {
        const q = quotes[h.symbol];
        return sum + (q ? q.regularMarketPrice * h.quantity : 0);
    }, 0);

    const totalCost = holdings.reduce((sum, h) => {
        return sum + (h.avg_cost != null ? h.avg_cost * h.quantity : 0);
    }, 0);

    const hasAnyCost = holdings.some(h => h.avg_cost != null);
    const gainLoss = totalValue - totalCost;
    const gainLossPct = totalCost > 0 ? (gainLoss / totalCost) * 100 : null;

    return (
        <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-blue-500" />
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">My Stocks</h3>
                    <span className="text-xs text-slate-400">({holdings.length})</span>
                </div>
                <Button size="sm" variant="outline" onClick={() => setShowAddForm(v => !v)} className="h-8 text-xs gap-1">
                    <Plus className="h-3 w-3" /> Add Stock
                </Button>
            </div>

            {/* Add form */}
            {showAddForm && (
                <div className="bg-white border border-slate-200 rounded-xl p-4 mb-4 space-y-3">
                    <div className="flex gap-2">
                        <div className="flex-1">
                            <label className="text-xs text-slate-500 mb-1 block">Ticker Symbol *</label>
                            <Input
                                placeholder="e.g. AAPL"
                                value={addSymbol}
                                onChange={e => setAddSymbol(e.target.value.toUpperCase())}
                                className="h-9 text-sm uppercase"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="text-xs text-slate-500 mb-1 block">Name (optional)</label>
                            <Input
                                placeholder="e.g. Apple Inc."
                                value={addName}
                                onChange={e => setAddName(e.target.value)}
                                className="h-9 text-sm"
                            />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="flex-1">
                            <label className="text-xs text-slate-500 mb-1 block">Quantity (shares) *</label>
                            <Input
                                type="number"
                                placeholder="e.g. 10"
                                value={addQty}
                                onChange={e => setAddQty(e.target.value)}
                                className="h-9 text-sm"
                                min="0"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="text-xs text-slate-500 mb-1 block">Avg Cost / Share (optional)</label>
                            <Input
                                type="number"
                                placeholder="e.g. 150.00"
                                value={addAvgCost}
                                onChange={e => setAddAvgCost(e.target.value)}
                                className="h-9 text-sm"
                                min="0"
                            />
                        </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                        <Button size="sm" variant="ghost" onClick={() => setShowAddForm(false)} className="h-8 text-xs">Cancel</Button>
                        <Button size="sm" onClick={handleAdd} disabled={addMutation.isPending} className="h-8 text-xs">
                            {addMutation.isPending ? "Adding…" : "Add"}
                        </Button>
                    </div>
                </div>
            )}

            {/* Portfolio summary */}
            {holdings.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                    <div className="bg-white border border-slate-100 rounded-xl p-3">
                        <div className="text-xs text-slate-500 mb-1">Total Market Value</div>
                        <div className="text-lg font-bold text-slate-900">
                            {loadingQuotes ? <Skeleton className="h-6 w-24" /> : totalValue > 0 ? totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}
                        </div>
                    </div>
                    {hasAnyCost && (
                        <>
                            <div className="bg-white border border-slate-100 rounded-xl p-3">
                                <div className="text-xs text-slate-500 mb-1">Total Cost Basis</div>
                                <div className="text-lg font-bold text-slate-900">{totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                            </div>
                            <div className={`border rounded-xl p-3 ${gainLoss >= 0 ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"}`}>
                                <div className="text-xs text-slate-500 mb-1">Unrealised P&L</div>
                                <div className={`text-lg font-bold ${gainLoss >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                                    {gainLoss >= 0 ? "+" : ""}{gainLoss.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                    {gainLossPct != null && <span className="text-xs ml-1">({gainLoss >= 0 ? "+" : ""}{gainLossPct.toFixed(2)}%)</span>}
                                </div>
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
                        const up = q ? q.regularMarketChangePercent >= 0 : null;
                        const marketVal = q ? q.regularMarketPrice * h.quantity : null;
                        const costBasis = h.avg_cost != null ? h.avg_cost * h.quantity : null;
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
                                                <button onClick={() => handleEdit(h)} className="p-1 text-slate-400 hover:text-slate-700 transition-colors">
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button onClick={() => deleteMutation.mutate(h.id)} className="p-1 text-slate-400 hover:text-rose-500 transition-colors">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </>
                                        )}
                                        {isEditing && (
                                            <>
                                                <button onClick={() => handleSaveEdit(h.id)} className="p-1 text-emerald-600 hover:text-emerald-700">
                                                    <Check className="h-3.5 w-3.5" />
                                                </button>
                                                <button onClick={() => setEditingId(null)} className="p-1 text-slate-400 hover:text-slate-700">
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
                                    <div className="mt-2 flex items-end justify-between">
                                        <div>
                                            <div className="text-xs text-slate-400">{h.quantity} shares{h.avg_cost != null ? ` @ ${h.avg_cost}` : ""}</div>
                                            {q && (
                                                <div className="text-sm font-bold text-slate-900">
                                                    {q.regularMarketPrice?.toLocaleString(undefined, { maximumFractionDigits: 2 })} {q.currency}
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            {marketVal != null && (
                                                <div className="text-sm font-semibold text-slate-700">
                                                    {marketVal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                                </div>
                                            )}
                                            {pl != null && (
                                                <div className={`text-xs font-medium ${pl >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                                                    {pl >= 0 ? "+" : ""}{pl.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                                    {plPct != null && ` (${pl >= 0 ? "+" : ""}${plPct.toFixed(1)}%)`}
                                                </div>
                                            )}
                                        </div>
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