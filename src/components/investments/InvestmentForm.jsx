import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { X } from "lucide-react";

const investmentTypes = [
    { value: "stocks", label: "Stocks/Shares" },
    { value: "etf", label: "ETF" },
    { value: "unit_trust", label: "Unit Trust/Mutual Fund" },
    { value: "real_estate", label: "Real Estate/REIT" },
    { value: "commodities", label: "Commodities" },
    { value: "bonds", label: "Bonds" },
    { value: "crypto", label: "Cryptocurrency" }
];

const riskLevels = [
    { value: "low", label: "Low Risk" },
    { value: "medium", label: "Medium Risk" },
    { value: "high", label: "High Risk" }
];

export default function InvestmentForm({ onSubmit, onCancel, initialData, baseCurrency }) {
    const [formData, setFormData] = useState(initialData || {
        name: "",
        type: "",
        ticker_symbol: "",
        amount_invested: "",
        current_value: "",
        currency: baseCurrency || "SGD",
        purchase_date: new Date().toISOString().split('T')[0],
        expected_return: "",
        risk_level: "medium",
        notes: ""
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const processedData = {
            ...formData,
            amount_invested: parseFloat(formData.amount_invested),
            current_value: parseFloat(formData.current_value),
            expected_return: formData.expected_return ? parseFloat(formData.expected_return) : undefined
        };
        onSubmit(processedData);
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
                    {initialData ? "Edit Investment" : "Add Investment"}
                </h3>
                <Button variant="ghost" size="icon" onClick={onCancel}>
                    <X className="h-5 w-5" />
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 space-y-2">
                        <Label>Investment Name</Label>
                        <Input
                            placeholder="e.g., Apple Inc., S&P 500 ETF"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Type</Label>
                        <Select
                            value={formData.type}
                            onValueChange={(value) => setFormData({ ...formData, type: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                {investmentTypes.map((type) => (
                                    <SelectItem key={type.value} value={type.value}>
                                        {type.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Ticker/Symbol (Optional)</Label>
                        <Input
                            placeholder="AAPL, QQQ, etc."
                            value={formData.ticker_symbol}
                            onChange={(e) => setFormData({ ...formData, ticker_symbol: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Amount Invested</Label>
                        <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={formData.amount_invested}
                            onChange={(e) => setFormData({ ...formData, amount_invested: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Current Value</Label>
                        <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={formData.current_value}
                            onChange={(e) => setFormData({ ...formData, current_value: e.target.value })}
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
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Purchase Date</Label>
                        <Input
                            type="date"
                            value={formData.purchase_date}
                            onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Expected Annual Return (%)</Label>
                        <Input
                            type="number"
                            step="0.1"
                            placeholder="7.0"
                            value={formData.expected_return}
                            onChange={(e) => setFormData({ ...formData, expected_return: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Risk Level</Label>
                        <Select
                            value={formData.risk_level}
                            onValueChange={(value) => setFormData({ ...formData, risk_level: value })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {riskLevels.map((level) => (
                                    <SelectItem key={level.value} value={level.value}>
                                        {level.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="col-span-2 space-y-2">
                        <Label>Notes (Optional)</Label>
                        <Textarea
                            placeholder="Any additional details..."
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            rows={3}
                        />
                    </div>
                </div>

                <div className="flex gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                        Cancel
                    </Button>
                    <Button 
                        type="submit" 
                        className="flex-1 bg-violet-500 hover:bg-violet-600"
                    >
                        {initialData ? "Update" : "Add"} Investment
                    </Button>
                </div>
            </form>
        </motion.div>
    );
}