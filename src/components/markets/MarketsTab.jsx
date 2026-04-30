import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import MarketIndices from "./MarketIndices";
import StockSearch from "./StockSearch";
import FavoritesList from "./FavoritesList";
import StockDetailPanel from "./StockDetailPanel";
import { Star } from "lucide-react";

const BOOKMARKS_KEY = "finbananas_market_bookmarks";

function loadBookmarks() {
    try { return JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]"); } catch { return []; }
}

function saveBookmarks(bm) {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bm));
}

export default function MarketsTab() {
    const [indices, setIndices] = useState([]);
    const [loadingIndices, setLoadingIndices] = useState(true);
    const [bookmarks, setBookmarks] = useState(loadBookmarks);
    const [selectedSymbol, setSelectedSymbol] = useState(null);
    const [selectedName, setSelectedName] = useState("");

    useEffect(() => {
        base44.functions.invoke("getMarketData", { action: "indices" }).then(res => {
            setIndices(res.data?.indices || []);
            setLoadingIndices(false);
        }).catch(() => setLoadingIndices(false));
    }, []);

    const handleToggleBookmark = (stock) => {
        setBookmarks(prev => {
            const exists = prev.some(b => b.symbol === stock.symbol);
            const next = exists ? prev.filter(b => b.symbol !== stock.symbol) : [...prev, stock];
            saveBookmarks(next);
            return next;
        });
    };

    const handleSelectSymbol = (symbol, name) => {
        setSelectedSymbol(symbol);
        setSelectedName(name);
    };

    return (
        <div>
            <StockSearch
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onSelectSymbol={handleSelectSymbol}
            />

            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Global Indices</h3>
            <MarketIndices
                indices={indices}
                isLoading={loadingIndices}
                onSelectSymbol={handleSelectSymbol}
            />

            <div className="flex items-center gap-2 mb-3">
                <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Favourites</h3>
                <span className="text-xs text-slate-400">({bookmarks.length})</span>
            </div>
            <FavoritesList
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onSelectSymbol={handleSelectSymbol}
            />

            {selectedSymbol && (
                <StockDetailPanel
                    symbol={selectedSymbol}
                    name={selectedName}
                    isBookmarked={bookmarks.some(b => b.symbol === selectedSymbol)}
                    onToggleBookmark={() => handleToggleBookmark({ symbol: selectedSymbol, name: selectedName })}
                    onClose={() => setSelectedSymbol(null)}
                />
            )}
        </div>
    );
}