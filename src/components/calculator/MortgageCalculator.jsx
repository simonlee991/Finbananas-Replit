import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";

export default function MortgageCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const [inputs, setInputs] = useState({
        annualIncome: "",
        monthlyDebts: "",
        downPayment: "",
        interestRate: "3.5",
        loanTerm: "30"
    });
    const [result, setResult] = useState(null);

    const calculate = () => {
        const income = parseFloat(inputs.annualIncome) || 0;
        const debts = parseFloat(inputs.monthlyDebts) || 0;
        const down = parseFloat(inputs.downPayment) || 0;
        const rate = parseFloat(inputs.interestRate) / 100 / 12;
        const months = parseFloat(inputs.loanTerm) * 12;

        // 28% rule: monthly payment shouldn't exceed 28% of gross monthly income
        const maxMonthlyPayment = (income / 12) * 0.28 - debts;
        
        // Calculate max loan amount using mortgage formula
        const maxLoan = maxMonthlyPayment * ((Math.pow(1 + rate, months) - 1) / (rate * Math.pow(1 + rate, months)));
        
        const maxHomePrice = maxLoan + down;

        setResult({
            maxHomePrice: Math.round(maxHomePrice),
            maxLoan: Math.round(maxLoan),
            monthlyPayment: Math.round(maxMonthlyPayment),
            downPayment: down
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Mortgage Affordability Calculator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label>Annual Income ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={inputs.annualIncome}
                            onChange={(e) => setInputs({...inputs, annualIncome: e.target.value})}
                            placeholder="80000"
                        />
                    </div>
                    <div>
                        <Label>Monthly Debts ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={inputs.monthlyDebts}
                            onChange={(e) => setInputs({...inputs, monthlyDebts: e.target.value})}
                            placeholder="500"
                        />
                    </div>
                    <div>
                        <Label>Down Payment ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={inputs.downPayment}
                            onChange={(e) => setInputs({...inputs, downPayment: e.target.value})}
                            placeholder="50000"
                        />
                    </div>
                    <div>
                        <Label>Interest Rate (%)</Label>
                        <Input
                            type="number"
                            step="0.1"
                            value={inputs.interestRate}
                            onChange={(e) => setInputs({...inputs, interestRate: e.target.value})}
                        />
                    </div>
                    <div>
                        <Label>Loan Term (years)</Label>
                        <Input
                            type="number"
                            value={inputs.loanTerm}
                            onChange={(e) => setInputs({...inputs, loanTerm: e.target.value})}
                        />
                    </div>
                </div>

                <Button onClick={calculate} className="w-full bg-emerald-600 hover:bg-emerald-700">
                    Calculate Affordability
                </Button>

                {result && (
                    <div className="mt-6 space-y-4">
                        <div className="bg-emerald-50 rounded-xl p-6">
                            <p className="text-sm text-emerald-700 mb-2">Maximum Home Price</p>
                            <p className="text-3xl font-bold text-emerald-900">
                                {formatCurrency(result.maxHomePrice, baseCurrency)}
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">Max Loan Amount</p>
                                <p className="text-lg font-semibold text-slate-900">
                                    {formatCurrency(result.maxLoan, baseCurrency)}
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">Monthly Payment</p>
                                <p className="text-lg font-semibold text-slate-900">
                                    {formatCurrency(result.monthlyPayment, baseCurrency)}
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">Down Payment</p>
                                <p className="text-lg font-semibold text-slate-900">
                                    {formatCurrency(result.downPayment, baseCurrency)}
                                </p>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-4">
                            *Based on the 28% rule: monthly housing costs should not exceed 28% of gross monthly income.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}