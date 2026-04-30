import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import MarketIndices from "./MarketIndices";
import StockSearch from "./StockSearch";
import FavoritesList from "./FavoritesList";
import StockDetailPanel from "./StockDetailPanel";
import { Star } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const BOOKMARKS_KEY = "finbananas_market_bookmarks";

export default function MarketsTab() {
    const [indices, setIndices] = useState([]);
    const [loadingIndices, setLoadingIndices] = useState(true);
    const [selectedSymbol, setSelectedSymbol] = useState(null);
    const [selectedName, setSelectedName] = useState("");
    const queryClient = useQueryClient();

    // Check if user is logged in
    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    // Load favourites from DB if logged in, else localStorage
    const { data: dbFavorites = [] } = useQuery({
        queryKey: ['stockFavorites'],
        queryFn: () => base44.entities.StockFavorite.list(),
        enabled: !!user,
    });

    const localBookmarks = !user
        ? (() => { try { return JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]"); } catch { return []; } })()
        : [];

    const bookmarks = user ? dbFavorites : localBookmarks;

    // Mutations for DB
    const addFavMutation = useMutation({
        mutationFn: (stock) => base44.entities.StockFavorite.create({ symbol: stock.symbol, name: stock.name }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stockFavorites'] }),
    });

    const removeFavMutation = useMutation({
        mutationFn: (id) => base44.entities.StockFavorite.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stockFavorites'] }),
    });

    useEffect(() => {
        base44.functions.invoke("getMarketData", { action: "indices" }).then(res => {
            setIndices(res.data?.indices || []);
            setLoadingIndices(false);
        }).catch(() => setLoadingIndices(false));
    }, []);

    const handleToggleBookmark = (stock) => {
        if (user) {
            const existing = dbFavorites.find(b => b.symbol === stock.symbol);
            if (existing) {
                removeFavMutation.mutate(existing.id);
            } else {
                addFavMutation.mutate(stock);
            }
        } else {
            // Fallback: localStorage for guests
            const current = (() => { try { return JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]"); } catch { return []; } })();
            const exists = current.some(b => b.symbol === stock.symbol);
            const next = exists ? current.filter(b => b.symbol !== stock.symbol) : [...current, stock];
            localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
        }
    };

    const handleSelectSymbol = (symbol, name) => {
        // Scroll to top immediately so the fixed overlay is fully visible on mobile
        window.scrollTo({ top: 0, behavior: 'instant' });
        const mainContainer = document.querySelector('main');
        if (mainContainer) mainContainer.scrollTop = 0;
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