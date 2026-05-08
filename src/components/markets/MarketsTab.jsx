import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import MarketIndices from "./MarketIndices";
import StockSearch from "./StockSearch";
import FavoritesList from "./FavoritesList";
import MyStocksList from "./MyStocksList";
import StockDetailPanel from "./StockDetailPanel";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import LoginPromptDialog from "@/components/ui/LoginPromptDialog";

const BOOKMARKS_KEY = "finbananas_market_bookmarks";

export default function MarketsTab() {
    const [indices, setIndices] = useState([]);
    const [loadingIndices, setLoadingIndices] = useState(true);
    const [selectedSymbol, setSelectedSymbol] = useState(null);
    const [selectedName, setSelectedName] = useState("");
    const [activeTab, setActiveTab] = useState("mystocks");
    const queryClient = useQueryClient();

    // Check if user is logged in
    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    const { data: holdings = [] } = useQuery({
        queryKey: ["stockHoldings"],
        queryFn: () => base44.entities.StockHolding.list(),
        enabled: !!user,
    });

    // Load favourites from DB if logged in, else localStorage
    const { data: dbFavorites = [] } = useQuery({
        queryKey: ['stockFavorites'],
        queryFn: () => base44.entities.StockFavorite.list(),
        enabled: !!user,
    });

    const bookmarks = user ? dbFavorites : [];

    // Mutations for DB
    const addFavMutation = useMutation({
        mutationFn: (stock) => base44.entities.StockFavorite.create({ symbol: stock.symbol, name: stock.name }),
        onMutate: async (stock) => {
            await queryClient.cancelQueries({ queryKey: ['stockFavorites'] });
            const previous = queryClient.getQueryData(['stockFavorites']);
            queryClient.setQueryData(['stockFavorites'], old => [
                ...(old || []),
                { symbol: stock.symbol, name: stock.name, id: `temp_${Date.now()}` }
            ]);
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['stockFavorites'], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stockFavorites'] }),
    });

    const removeFavMutation = useMutation({
        mutationFn: (id) => base44.entities.StockFavorite.delete(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ['stockFavorites'] });
            const previous = queryClient.getQueryData(['stockFavorites']);
            queryClient.setQueryData(['stockFavorites'], old => (old || []).filter(b => b.id !== id));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['stockFavorites'], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stockFavorites'] }),
    });

    useEffect(() => {
        const CACHE_KEY = "finbananas_indices_cache";
        const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

        // Try local cache first for instant load
        try {
            const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
            if (cached && Date.now() - cached.ts < CACHE_TTL) {
                setIndices(cached.indices);
                setLoadingIndices(false);
                return; // skip network call
            }
        } catch {}

        base44.functions.invoke("getMarketData", { action: "indices" }).then(res => {
            const indices = res.data?.indices || [];
            setIndices(indices);
            setLoadingIndices(false);
            try { localStorage.setItem(CACHE_KEY, JSON.stringify({ indices, ts: Date.now() })); } catch {}
        }).catch(() => setLoadingIndices(false));
    }, []);

    const [showLoginPrompt, setShowLoginPrompt] = useState(false);

    const handleToggleBookmark = (stock) => {
        if (!user) {
            setShowLoginPrompt(true);
            return;
        }
        const existing = dbFavorites.find(b => b.symbol === stock.symbol);
        if (existing) {
            removeFavMutation.mutate(existing.id);
        } else {
            addFavMutation.mutate(stock);
        }
    };

    const handleSelectSymbol = (symbol, name) => {
        setSelectedSymbol(symbol);
        setSelectedName(name);
    };

    const indexSymbols = new Set(indices.map(i => i.symbol));

    return (
        <div>
        <LoginPromptDialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt} />
            <StockSearch
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onSelectSymbol={handleSelectSymbol}
                user={user}
            />

            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Global Indices</h3>
            <MarketIndices
                indices={indices}
                isLoading={loadingIndices}
                onSelectSymbol={handleSelectSymbol}
            />

            {/* My Stocks / Favourites Tabs — only shown to logged-in users */}
            {user && (
                <div className="mt-6">
                    <div className="flex items-center justify-between mb-4">
                        <Tabs value={activeTab} onValueChange={setActiveTab}>
                            <TabsList className="bg-white border border-slate-200">
                                <TabsTrigger value="mystocks">My Stocks ({holdings.length})</TabsTrigger>
                                <TabsTrigger value="favourites">Favourites ({bookmarks.length})</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>

                    {activeTab === "favourites" && (
                        <FavoritesList
                            bookmarks={bookmarks}
                            onToggleBookmark={handleToggleBookmark}
                            onSelectSymbol={handleSelectSymbol}
                        />
                    )}

                    {activeTab === "mystocks" && (
                        <MyStocksList onSelectSymbol={handleSelectSymbol} />
                    )}
                </div>
            )}

            {selectedSymbol && (
                <StockDetailPanel
                    symbol={selectedSymbol}
                    name={selectedName}
                    isBookmarked={bookmarks.some(b => b.symbol === selectedSymbol)}
                    onToggleBookmark={() => handleToggleBookmark({ symbol: selectedSymbol, name: selectedName })}
                    onClose={() => setSelectedSymbol(null)}
                    user={user}
                    isIndex={indexSymbols.has(selectedSymbol)}
                />
            )}
        </div>
    );
}