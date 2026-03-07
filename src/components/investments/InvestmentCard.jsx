import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/components/utils/CurrencyConverter";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const investmentIcons = {
    stocks: "📊",
    etf: "📈",
    unit_trust: "🏦",
    real_estate: "🏠",
    commodities: "⚡",
    bonds: "📜",
    crypto: "₿"
};

const riskColors = {
    low: "bg-green-100 text-green-800 border-green-200",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    high: "bg-red-100 text-red-800 border-red-200"
};

export default function InvestmentCard({ investment, onEdit, onDelete, index = 0, baseEquivalent, baseCurrency = "SGD" }) {
    const currency = investment.currency || baseCurrency;
    const gainLoss = investment.current_value - investment.amount_invested;
    const gainLossPercent = ((gainLoss / investment.amount_invested) * 100).toFixed(2);
    const isProfit = gainLoss >= 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group relative bg-card rounded-xl border border-slate-100 dark:border-slate-800 p-5 hover:shadow-lg hover:border-slate-200 dark:hover:border-slate-700 transition-all"
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    {investment.logo_url ? (
                        <img src={investment.logo_url} alt={investment.name} className="w-10 h-10 object-contain" />
                    ) : (
                        <span className="text-2xl">{investmentIcons[investment.type] || "💰"}</span>
                    )}
                    <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white">{investment.name}</h4>
                        {investment.ticker_symbol && (
                            <p className="text-sm text-slate-500 dark:text-slate-400">{investment.ticker_symbol}</p>
                        )}
                        <p className="text-xs text-slate-400 dark:text-slate-500 capitalize mt-1">
                            {investment.type.replace(/_/g, " ")}
                        </p>
                    </div>
                </div>
                
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-100 md:opacity-0 md:group-hover:opacity-100 md:transition-opacity h-11 w-11"
                        >
                            <MoreHorizontal className="h-5 w-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(investment)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                            onClick={() => onDelete(investment.id)}
                            className="text-rose-600"
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Invested</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                        {formatCurrency(investment.amount_invested, currency)}
                    </span>
                </div>
                
                <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Current Value</span>
                    <div className="text-right">
                        <span className="font-semibold text-slate-900 dark:text-white">
                            {formatCurrency(investment.current_value, currency)}
                        </span>
                        {currency !== baseCurrency && baseEquivalent && (
                            <p className="text-xs text-slate-500">
                                ≈ {formatCurrency(baseEquivalent, baseCurrency)}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-sm font-medium dark:text-slate-300">Gain/Loss</span>
                    <div className="flex items-center gap-2">
                        <span className={`font-semibold ${isProfit ? "text-emerald-600" : "text-rose-600"}`}>
                            {isProfit ? "+" : ""}{formatCurrency(gainLoss, currency)}
                        </span>
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                            isProfit ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                        }`}>
                            {isProfit ? (
                                <TrendingUp className="h-3 w-3" />
                            ) : (
                                <TrendingDown className="h-3 w-3" />
                            )}
                            {gainLossPercent}%
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
                {investment.risk_level && (
                    <div className={`px-2 py-1 rounded-lg text-xs font-medium border ${riskColors[investment.risk_level]}`}>
                        {investment.risk_level.toUpperCase()} RISK
                    </div>
                )}
                {investment.expected_return && (
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                        Expected: {investment.expected_return}% p.a.
                    </div>
                )}
            </div>
        </motion.div>
    );
}