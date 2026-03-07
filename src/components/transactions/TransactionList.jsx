import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { ArrowUpRight, ArrowDownRight, MoreHorizontal, Pencil, Trash2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "../utils/CurrencyConverter";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const categoryLabels = {
    salary: "Salary",
    freelance: "Freelance",
    investments: "Investments",
    rental: "Rental",
    other_income: "Other Income",
    housing: "Housing",
    utilities: "Utilities",
    groceries: "Groceries",
    transportation: "Transport",
    healthcare: "Healthcare",
    entertainment: "Entertainment",
    dining: "Dining",
    shopping: "Shopping",
    insurance: "Insurance",
    debt_payment: "Debt Payment",
    savings: "Savings",
    other_expense: "Other"
};

export default function TransactionList({ transactions, onEdit, onDelete, sgdEquivalents = {}, baseCurrency = "SGD" }) {

    return (
        <div className="space-y-3">
            <AnimatePresence>
                {transactions.map((transaction, index) => (
                    <motion.div
                        key={transaction.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ delay: index * 0.05 }}
                        className="group flex items-center justify-between p-4 bg-card rounded-xl border border-slate-100 dark:border-slate-800 hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700 transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-2.5 rounded-xl ${
                                transaction.type === "income" 
                                    ? "bg-emerald-50" 
                                    : "bg-rose-50"
                            }`}>
                                {transaction.type === "income" ? (
                                    <ArrowUpRight className="h-5 w-5 text-emerald-600" />
                                ) : (
                                    <ArrowDownRight className="h-5 w-5 text-rose-600" />
                                )}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <p className="font-medium text-slate-900 dark:text-white">
                                        {categoryLabels[transaction.category] || transaction.category}
                                    </p>
                                    {transaction.is_recurring && (
                                        <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                                    )}
                                </div>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    {transaction.description || format(new Date(transaction.date), "MMM d, yyyy")}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className={`font-semibold ${
                                    transaction.type === "income" 
                                        ? "text-emerald-600" 
                                        : "text-slate-900"
                                }`}>
                                    {transaction.type === "income" ? "+" : "-"}
                                    {formatCurrency(transaction.amount, transaction.currency || baseCurrency)}
                                </p>
                                {transaction.currency && transaction.currency !== baseCurrency && sgdEquivalents[transaction.id] && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        ≈ {formatCurrency(sgdEquivalents[transaction.id], baseCurrency)}
                                    </p>
                                )}
                                <p className="text-xs text-slate-400 dark:text-slate-500">
                                    {format(new Date(transaction.date), "MMM d")}
                                </p>
                            </div>
                            
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="opacity-0 group-hover:opacity-100 md:transition-opacity h-11 w-11 opacity-100 md:opacity-0"
                                    >
                                        <MoreHorizontal className="h-5 w-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => onEdit(transaction)}>
                                        <Pencil className="h-4 w-4 mr-2" />
                                        Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                        onClick={() => onDelete(transaction.id)}
                                        className="text-rose-600"
                                    >
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>

            {transactions.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-slate-400">No transactions yet</p>
                </div>
            )}
        </div>
    );
}