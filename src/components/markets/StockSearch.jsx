import React, { useState, useRef } from "react";
import { Search, Star, Loader2, PlusCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";
import AddToMyStocksModal from "./AddToMyStocksModal";
import LoginPromptDialog from "@/components/ui/LoginPromptDialog";

export default function StockSearch({ bookmarks, onToggleBookmark, onSelectSymbol, user }) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [addModal, setAddModal] = useState(null); // { symbol, name }
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const debounceRef = useRef(null);

    const handleChange = (e) => {
        const val = e.target.value;
        setQuery(val);
        clearTimeout(debounceRef.current);
        if (!val.trim()) { setResults([]); return; }
        debounceRef.current = setTimeout(async () => {
            setSearching(true);
            const res = await base44.functions.invoke("getMarketData", { action: "search", query: val });
            setResults(res.data?.results || []);
            setSearching(false);
        }, 400);
    };

    const isBookmarked = (symbol) => bookmarks.some(b => b.symbol === symbol);

    return (
        <>
        <div className="relative mb-6">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                    value={query}
                    onChange={handleChange}
                    placeholder="Search stocks, ETFs (e.g. AAPL, QQQ, Tesla)..."
                    className="pl-9 pr-10 h-11"
                />
                {searching && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center">
                        <Loader2 className="h-4 w-4 text-slate-400 animate-spin" />
                    </span>
                )}
            </div>
            {results.length > 0 && (
                <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                    {results.map((r) => (
                        <div
                            key={r.symbol}
                            className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0"
                        >
                            <div onClick={() => { onSelectSymbol(r.symbol, r.shortname || r.longname || r.symbol); setQuery(""); setResults([]); }} className="flex-1 min-w-0">
                                <span className="font-semibold text-slate-800 mr-2">{r.symbol}</span>
                                <span className="text-sm text-slate-500 truncate">{r.shortname || r.longname}</span>
                                <span className="ml-2 text-xs text-slate-400">{r.exchDisp}</span>
                            </div>
                            <div className="flex items-center gap-1 ml-2">
                                {user && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setAddModal({ symbol: r.symbol, name: r.shortname || r.longname || r.symbol }); setQuery(""); setResults([]); }}
                                        className="p-1 text-slate-400 hover:text-blue-500 transition-colors"
                                        title="Add to My Stocks"
                                    >
                                        <PlusCircle className="h-4 w-4" />
                                    </button>
                                )}
                                {user && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onToggleBookmark({ symbol: r.symbol, name: r.shortname || r.longname || r.symbol }); }}
                                        className="p-1 text-slate-400 hover:text-amber-500 transition-colors"
                                    >
                                        {isBookmarked(r.symbol) ? <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> : <Star className="h-4 w-4" />}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
        {addModal && (
            <AddToMyStocksModal
                symbol={addModal.symbol}
                name={addModal.name}
                onClose={() => setAddModal(null)}
            />
        )}
        <LoginPromptDialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt} />
        </>
    );
}