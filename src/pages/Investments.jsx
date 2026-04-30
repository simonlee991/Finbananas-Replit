import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Globe } from "lucide-react";
import MarketsTab from "@/components/markets/MarketsTab";

export default function Investments() {
    useEffect(() => {
        document.title = "Share Market - FinBananas | Global Markets";
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-emerald-100">
                            <Globe className="h-6 w-6 text-emerald-700" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">Share Market</h1>
                            <p className="text-slate-500 mt-1">Track global markets and research shares</p>
                        </div>
                    </div>
                </motion.div>

                <MarketsTab />
            </div>
        </div>
    );
}