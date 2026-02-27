import React, { useRef, useState, useCallback } from "react";
import { RefreshCw } from "lucide-react";

const THRESHOLD = 70;

export default function PullToRefresh({ onRefresh, children }) {
    const [pullDistance, setPullDistance] = useState(0);
    const [refreshing, setRefreshing] = useState(false);
    const startY = useRef(null);
    const containerRef = useRef(null);

    const handleTouchStart = useCallback((e) => {
        const el = containerRef.current;
        if (el && el.scrollTop === 0) {
            startY.current = e.touches[0].clientY;
        }
    }, []);

    const handleTouchMove = useCallback((e) => {
        if (startY.current === null) return;
        const delta = e.touches[0].clientY - startY.current;
        if (delta > 0) {
            e.preventDefault();
            setPullDistance(Math.min(delta * 0.5, THRESHOLD + 20));
        }
    }, []);

    const handleTouchEnd = useCallback(async () => {
        if (pullDistance >= THRESHOLD && !refreshing) {
            setRefreshing(true);
            setPullDistance(THRESHOLD);
            await onRefresh();
            setRefreshing(false);
        }
        setPullDistance(0);
        startY.current = null;
    }, [pullDistance, refreshing, onRefresh]);

    const progress = Math.min(pullDistance / THRESHOLD, 1);

    return (
        <div
            ref={containerRef}
            className="relative overflow-y-auto h-full"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Pull indicator */}
            <div
                className="flex items-center justify-center overflow-hidden transition-all duration-150 ease-out"
                style={{ height: pullDistance > 0 ? `${pullDistance}px` : refreshing ? `${THRESHOLD}px` : "0px" }}
            >
                <div
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200 shadow-sm"
                    style={{ opacity: progress }}
                >
                    <RefreshCw
                        className={`h-4 w-4 text-emerald-600 ${refreshing ? "animate-spin" : ""}`}
                        style={{ transform: `rotate(${progress * 360}deg)`, transition: refreshing ? "none" : undefined }}
                    />
                </div>
            </div>
            {children}
        </div>
    );
}