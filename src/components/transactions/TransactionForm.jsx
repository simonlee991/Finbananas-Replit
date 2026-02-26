import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { motion } from "framer-motion";
import { X } from "lucide-react";

const incomeCategories = [
    { value: "salary", label: "Salary" },
    { value: "freelance", label: "Freelance" },
    { value: "investments", label: "Investments" },
    { value: "rental", label: "Rental Income" },
    { value: "other_income", label: "Other" }
];

const expenseCategories = [
    { value: "housing", label: "Housing/Rent" },
    { value: "utilities", label: "Utilities" },
    { value: "groceries", label: "Groceries" },
    { value: "transportation", label: "Transportation" },
    { value: "healthcare", label: "Healthcare" },
    { value: "entertainment", label: "Entertainment" },
    { value: "dining", label: "Dining Out" },
    { value: "shopping", label: "Shopping" },
    { value: "insurance", label: "Insurance" },
    { value: "debt_payment", label: "Debt Payment" },
    { value: "savings", label: "Savings" },
    { value: "other_expense", label: "Other" }
];

export default function TransactionForm({ onSubmit, onCancel, initialData }) {
    const [formData, setFormData] = useState(initialData || {
        type: "expense",
        category: "",
        amount: "",
        currency: "SGD",
        description: "",
        date: new Date().toISOString().split('T')[0],
        is_recurring: false,
        recurring_frequency: ""
    });

    const categories = formData.type === "income" ? incomeCategories : expenseCategories;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            ...formData,
            amount: parseFloat(formData.amount)
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6"
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-900">
                    {initialData ? "Edit Transaction" : "Add Transaction"}
                </h3>
                <Button variant="ghost" size="icon" onClick={onCancel}>
                    <X className="h-5 w-5" />
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={() => setFormData({ ...formData, type: "income", category: "" })}
                        className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                            formData.type === "income"
                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                        Income
                    </button>
                    <button
                        type="button"
                        onClick={() => setFormData({ ...formData, type: "expense", category: "" })}
                        className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                            formData.type === "expense"
                                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/25"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                        Expense
                    </button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2 col-span-2">
                        <Label>Amount</Label>
                        <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Currency</Label>
                        <Select
                            value={formData.currency}
                            onValueChange={(value) => setFormData({ ...formData, currency: value })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="SGD">SGD</SelectItem>
                                <SelectItem value="USD">USD</SelectItem>
                                <SelectItem value="EUR">EUR</SelectItem>
                                <SelectItem value="GBP">GBP</SelectItem>
                                <SelectItem value="JPY">JPY</SelectItem>
                                <SelectItem value="AUD">AUD</SelectItem>
                                <SelectItem value="CAD">CAD</SelectItem>
                                <SelectItem value="MYR">MYR</SelectItem>
                                <SelectItem value="CNY">CNY</SelectItem>
                                <SelectItem value="HKD">HKD</SelectItem>
                                <SelectItem value="THB">THB</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Date</Label>
                    <Input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                        value={formData.category}
                        onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                            {categories.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value}>
                                    {cat.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Input
                        placeholder="What was this for?"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                    <div>
                        <p className="font-medium text-slate-900">Recurring Transaction</p>
                        <p className="text-sm text-slate-500">This happens regularly</p>
                    </div>
                    <Switch
                        checked={formData.is_recurring}
                        onCheckedChange={(checked) => setFormData({ ...formData, is_recurring: checked })}
                    />
                </div>

                {formData.is_recurring && (
                    <div className="space-y-2">
                        <Label>Frequency</Label>
                        <Select
                            value={formData.recurring_frequency}
                            onValueChange={(value) => setFormData({ ...formData, recurring_frequency: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="weekly">Weekly</SelectItem>
                                <SelectItem value="biweekly">Bi-weekly</SelectItem>
                                <SelectItem value="monthly">Monthly</SelectItem>
                                <SelectItem value="yearly">Yearly</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}

                <div className="flex gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                        Cancel
                    </Button>
                    <Button 
                        type="submit" 
                        className={`flex-1 ${
                            formData.type === "income" 
                                ? "bg-emerald-500 hover:bg-emerald-600" 
                                : "bg-rose-500 hover:bg-rose-600"
                        }`}
                    >
                        {initialData ? "Update" : "Add"} Transaction
                    </Button>
                </div>
            </form>
        </motion.div>
    );
}