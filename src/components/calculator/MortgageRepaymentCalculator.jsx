import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";

export default function MortgageRepaymentCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const [inputs, setInputs] = useState({
        loanAmount: "",
        interestRate: "3.5",
        loanTerm: "30"
    });
    const [result, setResult] = useState(null);

    const calculate = () => {
        const P = parseFloat(inputs.loanAmount) || 0;
        const r = parseFloat(inputs.interestRate) / 100 / 12;
        const n = parseFloat(inputs.loanTerm) * 12;

        // Monthly payment formula: M = P[r(1+r)^n]/[(1+r)^n-1]
        const monthlyPayment = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        
        const totalPayment = monthlyPayment * n;
        const totalInterest = totalPayment - P;

        setResult({
            monthlyPayment: Math.round(monthlyPayment),
            totalPayment: Math.round(totalPayment),
            totalInterest: Math.round(totalInterest),
            principalAmount: P
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Mortgage Repayment Calculator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <Label>Loan Amount ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={inputs.loanAmount}
                            onChange={(e) => setInputs({...inputs, loanAmount: e.target.value})}
                            placeholder="300000"
                        />
                    </div>
                    <div>
                        <Label>Interest Rate (% per year)</Label>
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
                    Calculate Monthly Payment
                </Button>

                {result && (
                    <div className="mt-6 space-y-4">
                        <div className="bg-emerald-50 rounded-xl p-6">
                            <p className="text-sm text-emerald-700 mb-2">Monthly Payment</p>
                            <p className="text-3xl font-bold text-emerald-900">
                                {formatCurrency(result.monthlyPayment, baseCurrency)}
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">Principal Amount</p>
                                <p className="text-lg font-semibold text-slate-900">
                                    {formatCurrency(result.principalAmount, baseCurrency)}
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">Total Interest</p>
                                <p className="text-lg font-semibold text-amber-600">
                                    {formatCurrency(result.totalInterest, baseCurrency)}
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">Total Payment</p>
                                <p className="text-lg font-semibold text-slate-900">
                                    {formatCurrency(result.totalPayment, baseCurrency)}
                                </p>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-4">
                            *This calculation assumes a fixed interest rate and does not include property taxes, insurance, or other fees.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}