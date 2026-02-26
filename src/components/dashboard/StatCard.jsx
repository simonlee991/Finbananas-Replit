import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const StatCard = React.memo(({ title, value, subtitle, icon: Icon, trend, trendUp, className, delay = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            className={cn(
                "relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm border border-slate-100",
                className
            )}
        >
            <div className="flex items-start justify-between">
                <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-500 tracking-wide uppercase">
                        {title}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 tracking-tight">
                        {value}
                    </p>
                    {subtitle && (
                        <p className="text-sm text-slate-500">{subtitle}</p>
                    )}
                    {trend && (
                        <div className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                            trendUp ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                        )}>
                            {trendUp ? "↑" : "↓"} {trend}
                        </div>
                    )}
                </div>
                {Icon && (
                    <div className="p-3 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100">
                        <Icon className="h-6 w-6 text-slate-600" />
                    </div>
                )}
            </div>
        </motion.div>
    );
});

StatCard.displayName = "StatCard";

export default StatCard;