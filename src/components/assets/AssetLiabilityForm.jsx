import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { X } from "lucide-react";

const assetTypes = [
    { value: "cash", label: "Cash" },
    { value: "savings", label: "Savings Account" },
    { value: "investments", label: "Investments" },
    { value: "retirement", label: "Retirement (401k/IRA)" },
    { value: "real_estate", label: "Real Estate" },
    { value: "vehicle", label: "Vehicle" },
    { value: "crypto", label: "Cryptocurrency" },
    { value: "other", label: "Other" }
];

const liabilityTypes = [
    { value: "mortgage", label: "Mortgage" },
    { value: "car_loan", label: "Car Loan" },
    { value: "student_loan", label: "Student Loan" },
    { value: "credit_card", label: "Credit Card" },
    { value: "personal_loan", label: "Personal Loan" },
    { value: "other", label: "Other" }
];

export default function AssetLiabilityForm({ mode = "asset", onSubmit, onCancel, initialData }) {
    const isAsset = mode === "asset";
    const types = isAsset ? assetTypes : liabilityTypes;

    const [formData, setFormData] = useState(initialData || {
        name: "",
        type: "",
        [isAsset ? "value" : "balance"]: "",
        currency: "SGD",
        [isAsset ? "expected_growth_rate" : "interest_rate"]: "",
        ...(isAsset ? {} : { minimum_payment: "" }),
        notes: ""
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const processedData = {
            ...formData,
            [isAsset ? "value" : "balance"]: parseFloat(formData[isAsset ? "value" : "balance"]),
            [isAsset ? "expected_growth_rate" : "interest_rate"]: formData[isAsset ? "expected_growth_rate" : "interest_rate"] 
                ? parseFloat(formData[isAsset ? "expected_growth_rate" : "interest_rate"]) 
                : undefined,
            ...(isAsset ? {} : { 
                minimum_payment: formData.minimum_payment ? parseFloat(formData.minimum_payment) : undefined 
            })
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
                    {initialData ? "Edit" : "Add"} {isAsset ? "Asset" : "Liability"}
                </h3>
                <Button variant="ghost" size="icon" onClick={onCancel}>
                    <X className="h-5 w-5" />
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                        placeholder={isAsset ? "e.g., Emergency Fund" : "e.g., Chase Credit Card"}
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
                            {types.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                    {type.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2 col-span-2">
                            <Label>{isAsset ? "Current Value" : "Balance Owed"}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData[isAsset ? "value" : "balance"]}
                                onChange={(e) => setFormData({ 
                                    ...formData, 
                                    [isAsset ? "value" : "balance"]: e.target.value 
                                })}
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
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>{isAsset ? "Expected Growth Rate" : "Interest Rate"}</Label>
                        <div className="relative">
                            <Input
                                type="number"
                                step="0.1"
                                placeholder="0.0"
                                value={formData[isAsset ? "expected_growth_rate" : "interest_rate"]}
                                onChange={(e) => setFormData({ 
                                    ...formData, 
                                    [isAsset ? "expected_growth_rate" : "interest_rate"]: e.target.value 
                                })}
                                className="pr-8"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">%</span>
                        </div>
                    </div>
                </div>

                {!isAsset && (
                    <div className="space-y-2">
                        <Label>Minimum Monthly Payment</Label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.minimum_payment}
                                onChange={(e) => setFormData({ ...formData, minimum_payment: e.target.value })}
                                className="pl-8"
                            />
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    <Label>Notes (optional)</Label>
                    <Textarea
                        placeholder="Any additional details..."
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows={3}
                    />
                </div>

                <div className="flex gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                        Cancel
                    </Button>
                    <Button 
                        type="submit" 
                        className={`flex-1 ${
                            isAsset 
                                ? "bg-emerald-500 hover:bg-emerald-600" 
                                : "bg-amber-500 hover:bg-amber-600"
                        }`}
                    >
                        {initialData ? "Update" : "Add"} {isAsset ? "Asset" : "Liability"}
                    </Button>
                </div>
            </form>
        </motion.div>
    );
}