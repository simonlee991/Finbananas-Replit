import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X, PlusCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";

export default function AddToMyStocksModal({ symbol: initialSymbol, name: initialName, onClose }) {
    const [ticker, setTicker] = useState(initialSymbol || "");
    const [qty, setQty] = useState("");
    const [avgCost, setAvgCost] = useState("");
    const [success, setSuccess] = useState(false);
    const queryClient = useQueryClient();

    const resolvedSymbol = (initialSymbol || ticker).toUpperCase();

    const { data: existing } = useQuery({
        queryKey: ["stockHoldings"],
        queryFn: () => base44.entities.StockHolding.list(),
        select: (data) => data.find(h => h.symbol === resolvedSymbol),
        enabled: !!resolvedSymbol,
    });

    const addMutation = useMutation({
        mutationFn: (data) => existing
            ? base44.entities.StockHolding.update(existing.id, data)
            : base44.entities.StockHolding.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["stockHoldings"] });
            setSuccess(true);
            setTimeout(onClose, 1800);
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!resolvedSymbol || !qty || isNaN(Number(qty)) || Number(qty) <= 0) return;
        addMutation.mutate({
            symbol: resolvedSymbol,
            name: initialName || resolvedSymbol,
            quantity: Number(qty),
            avg_cost: avgCost ? Number(avgCost) : undefined,
        });
    };

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <PlusCircle className="h-5 w-5 text-blue-500" />
                        <h3 className="text-lg font-bold text-slate-900">Add to My Stocks</h3>
                    </div>
                    <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {success ? (
                    <div className="flex flex-col items-center justify-center py-8 gap-3">
                        <CheckCircle2 className="h-12 w-12 text-emerald-500" />
                        <p className="text-base font-semibold text-slate-800">Added to My Stocks!</p>
                        <p className="text-sm text-slate-500">{resolvedSymbol} has been saved to your portfolio.</p>
                    </div>
                ) : initialSymbol ? (
                    <div className="mb-4 px-3 py-2 bg-slate-50 rounded-xl">
                        <span className="font-bold text-slate-800">{initialSymbol}</span>
                        {initialName && initialName !== initialSymbol && (
                            <span className="text-sm text-slate-500 ml-2">{initialName}</span>
                        )}
                    </div>
                ) : (
                    <div className="mb-4">
                        <label className="text-sm font-medium text-slate-700 mb-1 block">Ticker Symbol *</label>
                        <Input
                            placeholder="e.g. AAPL"
                            value={ticker}
                            onChange={e => setTicker(e.target.value.toUpperCase())}
                            className="h-10 uppercase"
                            autoFocus
                        />
                    </div>
                )}

                {existing && !success && (
                    <div className="mb-3 text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
                        You already hold {existing.quantity} share(s). Saving will update your position.
                    </div>
                )}

                {!success && <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-slate-700 mb-1 block">Quantity (shares) *</label>
                        <Input
                            type="number"
                            placeholder="e.g. 10"
                            value={qty}
                            onChange={e => setQty(e.target.value)}
                            min="0"
                            step="any"
                            autoFocus={!!initialSymbol}
                            className="h-10"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-slate-700 mb-1 block">
                            Avg Cost / Share <span className="text-slate-400 font-normal">(optional)</span>
                        </label>
                        <Input
                            type="number"
                            placeholder="e.g. 150.00"
                            value={avgCost}
                            onChange={e => setAvgCost(e.target.value)}
                            min="0"
                            step="any"
                            className="h-10"
                        />
                        <p className="text-xs text-slate-400 mt-1">Used to calculate your unrealised profit/loss</p>
                    </div>
                    <div className="flex gap-2 pt-1">
                        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
                        <Button type="submit" className="flex-1" disabled={addMutation.isPending}>
                            {addMutation.isPending ? "Saving…" : existing ? "Update" : "Add"}
                        </Button>
                    </div>
                </form>}
            </div>
        </div>,
        document.body
    );
}