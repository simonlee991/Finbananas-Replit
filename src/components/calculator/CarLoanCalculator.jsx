import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Calculator } from "lucide-react";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";

export default function CarLoanCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const [loanAmount, setLoanAmount] = useState(50000);
    const [downPayment, setDownPayment] = useState(10000);
    const [interestRate, setInterestRate] = useState(3.5);
    const [loanTerm, setLoanTerm] = useState(5);

    const results = useMemo(() => {
        const principal = loanAmount - downPayment;
        if (principal <= 0) return null;

        const monthlyRate = interestRate / 100 / 12;
        const numPayments = loanTerm * 12;

        if (monthlyRate === 0) {
            const monthlyPayment = principal / numPayments;
            const totalPayment = principal;
            const totalInterest = 0;

            const yearlyData = [];
            for (let year = 1; year <= loanTerm; year++) {
                yearlyData.push({
                    year: `Year ${year}`,
                    principal: monthlyPayment * 12,
                    interest: 0
                });
            }

            return {
                monthlyPayment,
                totalPayment,
                totalInterest,
                principal,
                yearlyData
            };
        }

        const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
        const totalPayment = monthlyPayment * numPayments;
        const totalInterest = totalPayment - principal;

        // Calculate yearly breakdown
        const yearlyData = [];
        let remainingBalance = principal;

        for (let year = 1; year <= loanTerm; year++) {
            let yearlyPrincipal = 0;
            let yearlyInterest = 0;

            for (let month = 1; month <= 12; month++) {
                const interestPayment = remainingBalance * monthlyRate;
                const principalPayment = monthlyPayment - interestPayment;

                yearlyPrincipal += principalPayment;
                yearlyInterest += interestPayment;
                remainingBalance -= principalPayment;

                if (remainingBalance <= 0) break;
            }

            yearlyData.push({
                year: `Year ${year}`,
                principal: Math.round(yearlyPrincipal),
                interest: Math.round(yearlyInterest)
            });

            if (remainingBalance <= 0) break;
        }

        return {
            monthlyPayment,
            totalPayment,
            totalInterest,
            principal,
            yearlyData
        };
    }, [loanAmount, downPayment, interestRate, loanTerm]);

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calculator className="h-5 w-5 text-emerald-600" />
                        Car Loan Calculator
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="carPrice">Car Price ({baseCurrency})</Label>
                            <Input
                                id="carPrice"
                                type="number"
                                value={loanAmount}
                                onChange={(e) => setLoanAmount(Number(e.target.value))}
                                min="0"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="downPayment">Down Payment ({baseCurrency})</Label>
                            <Input
                                id="downPayment"
                                type="number"
                                value={downPayment}
                                onChange={(e) => setDownPayment(Number(e.target.value))}
                                min="0"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="interestRate">Interest Rate (%)</Label>
                            <Input
                                id="interestRate"
                                type="number"
                                step="0.1"
                                value={interestRate}
                                onChange={(e) => setInterestRate(Number(e.target.value))}
                                min="0"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="loanTerm">Loan Term (years)</Label>
                            <Input
                                id="loanTerm"
                                type="number"
                                value={loanTerm}
                                onChange={(e) => setLoanTerm(Number(e.target.value))}
                                min="1"
                                max="10"
                            />
                        </div>
                    </div>

                    {results && (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                                <Card className="bg-emerald-50 border-emerald-200">
                                    <CardContent className="pt-6">
                                        <p className="text-sm text-slate-600 mb-1">Loan Amount</p>
                                        <p className="text-2xl font-bold text-slate-900">
                                            {formatCurrency(results.principal, baseCurrency)}
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card className="bg-blue-50 border-blue-200">
                                    <CardContent className="pt-6">
                                        <p className="text-sm text-slate-600 mb-1">Monthly Payment</p>
                                        <p className="text-2xl font-bold text-slate-900">
                                            {formatCurrency(results.monthlyPayment, baseCurrency)}
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card className="bg-purple-50 border-purple-200">
                                    <CardContent className="pt-6">
                                        <p className="text-sm text-slate-600 mb-1">Total Interest</p>
                                        <p className="text-2xl font-bold text-slate-900">
                                            {formatCurrency(results.totalInterest, baseCurrency)}
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card className="bg-amber-50 border-amber-200">
                                    <CardContent className="pt-6">
                                        <p className="text-sm text-slate-600 mb-1">Total Payment</p>
                                        <p className="text-2xl font-bold text-slate-900">
                                            {formatCurrency(results.totalPayment, baseCurrency)}
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Payment Breakdown Over Years</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={results.yearlyData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="year" />
                                            <YAxis />
                                            <Tooltip 
                                                formatter={(value) => formatCurrency(value, baseCurrency)}
                                            />
                                            <Legend />
                                            <Bar dataKey="principal" fill="#10b981" name="Principal" stackId="a" />
                                            <Bar dataKey="interest" fill="#f59e0b" name="Interest" stackId="a" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </>
                    )}

                    {!results && (
                        <div className="text-center py-8 text-slate-500">
                            Please ensure the down payment is less than the car price.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}