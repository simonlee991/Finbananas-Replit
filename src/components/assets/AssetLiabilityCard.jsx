import { motion } from "framer-motion";
import { MoreHorizontal, Pencil, Trash2, TrendingUp, TrendingDown, Percent, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "../utils/CurrencyConverter";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const assetTypeIcons = {
    cash: "💵",
    savings: "🏦",
    investments: "📈",
    retirement: "🎯",
    real_estate: "🏠",
    vehicle: "🚗",
    crypto: "₿",
    other: "📦"
};

const liabilityTypeIcons = {
    mortgage: "🏠",
    car_loan: "🚗",
    student_loan: "🎓",
    credit_card: "💳",
    personal_loan: "💰",
    other: "📋"
};

const PROPERTY_LOCKED_NAMES = ["Property Asset Portfolio", "Property Mortgage Portfolio", "Stocks Asset Portfolio"];

export default function AssetLiabilityCard({ item, isAsset, onEdit, onDelete, index = 0, sgdEquivalent, baseCurrency = "SGD" }) {
    const icons = isAsset ? assetTypeIcons : liabilityTypeIcons;
    const value = isAsset ? item.value : item.balance;
    const rate = isAsset ? item.expected_growth_rate : item.interest_rate;
    const currency = item.currency || "SGD";
    const isPropertyLocked = PROPERTY_LOCKED_NAMES.includes(item.name);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group relative bg-card rounded-xl border border-slate-100 dark:border-slate-800 p-5 hover:shadow-lg hover:border-slate-200 dark:hover:border-slate-700 transition-all"
        >
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">{icons[item.type] || "📦"}</span>
                    <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                            {item.name}
                            {isPropertyLocked && <Lock className="h-3 w-3 text-slate-400" title="Auto-generated from Property page" />}
                        </h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">
                            {item.type.replace(/_/g, " ")}
                        </p>
                    </div>
                </div>
                
                {onEdit && onDelete && !isPropertyLocked && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                aria-label={`Options for ${item.name}`}
                                className="opacity-100 md:opacity-0 md:group-hover:opacity-100 md:transition-opacity h-11 w-11"
                            >
                                <MoreHorizontal className="h-5 w-5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEdit(item)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                                onClick={() => onDelete(item.id)}
                                className="text-rose-600"
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>

            <div className="mt-4 flex items-end justify-between">
                <div>
                    <p className={`text-2xl font-bold ${isAsset ? "text-emerald-600" : "text-rose-600"}`}>
                        {formatCurrency(value, currency)}
                    </p>
                    {currency !== baseCurrency && sgdEquivalent && (
                        <p className="text-sm text-slate-500">
                            ≈ {formatCurrency(sgdEquivalent, baseCurrency)}
                        </p>
                    )}
                    {!isAsset && item.minimum_payment && (
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Min. payment: {formatCurrency(item.minimum_payment, currency)}/mo
                        </p>
                    )}
                </div>
                
                {rate && (
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
                        isAsset ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                    }`}>
                        {isAsset ? (
                            <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                            <Percent className="h-3.5 w-3.5" />
                        )}
                        <span className="text-sm font-medium">{rate}%</span>
                    </div>
                )}
            </div>

            {item.notes && (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{item.notes}</p>
            )}
        </motion.div>
    );
}