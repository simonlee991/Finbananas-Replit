import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";

export default function MortgageCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const [annualIncome, setAnnualIncome] = useState(80000);
    const [monthlyDebts, setMonthlyDebts] = useState(500);
    const [downPayment, setDownPayment] = useState(50000);
    const [interestRate, setInterestRate] = useState(3.5);
    const [loanTerm, setLoanTerm] = useState(30);

    const result = useMemo(() => {
        const income = annualIncome || 0;
        const debts = monthlyDebts || 0;
        const down = downPayment || 0;
        const rate = interestRate / 100 / 12;
        const months = loanTerm * 12;

        // 40% rule: monthly payment shouldn't exceed 40% of gross monthly income
        const maxMonthlyPayment = (income / 12) * 0.40 - debts;
        
        // Calculate max loan amount using mortgage formula
        const maxLoan = maxMonthlyPayment * ((Math.pow(1 + rate, months) - 1) / (rate * Math.pow(1 + rate, months)));
        
        const maxHomePrice = maxLoan + down;

        return {
            maxHomePrice: Math.round(maxHomePrice),
            maxLoan: Math.round(maxLoan),
            monthlyPayment: Math.round(maxMonthlyPayment),
            downPayment: down
        };
    }, [annualIncome, monthlyDebts, downPayment, interestRate, loanTerm]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Mortgage Affordability Calculator</CardTitle>
                <p className="text-sm text-slate-500 mt-2">
                    Determine how much house you can afford based on your income and debts. 
                    <span className="block mt-1 text-slate-600">💡 Example: You earn {formatCurrency(80000, baseCurrency).replace('.00', '')}/year with {formatCurrency(500, baseCurrency).replace('.00', '')}/month in debt and have {formatCurrency(50000, baseCurrency).replace('.00', '')} saved for a down payment.</span>
                </p>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label>Annual Income ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={annualIncome}
                            onChange={(e) => setAnnualIncome(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>Monthly Debts ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={monthlyDebts}
                            onChange={(e) => setMonthlyDebts(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>Down Payment ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={downPayment}
                            onChange={(e) => setDownPayment(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>Interest Rate (%)</Label>
                        <Input
                            type="number"
                            step="0.1"
                            value={interestRate}
                            onChange={(e) => setInterestRate(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>Loan Term (years)</Label>
                        <Input
                            type="number"
                            value={loanTerm}
                            onChange={(e) => setLoanTerm(Number(e.target.value))}
                        />
                    </div>
                </div>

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
                            *Based on the 40% rule: monthly housing costs should not exceed 40% of gross monthly income.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}