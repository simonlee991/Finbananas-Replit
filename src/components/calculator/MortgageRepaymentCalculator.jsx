import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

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
        const years = parseFloat(inputs.loanTerm);

        // Monthly payment formula: M = P[r(1+r)^n]/[(1+r)^n-1]
        const monthlyPayment = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        
        const totalPayment = monthlyPayment * n;
        const totalInterest = totalPayment - P;

        // Calculate yearly breakdown
        const chartData = [];
        let balance = P;
        
        for (let year = 1; year <= years; year++) {
            let yearlyPrincipal = 0;
            let yearlyInterest = 0;
            
            for (let month = 1; month <= 12 && balance > 0; month++) {
                const interestPayment = balance * r;
                const principalPayment = monthlyPayment - interestPayment;
                
                yearlyInterest += interestPayment;
                yearlyPrincipal += principalPayment;
                balance -= principalPayment;
            }
            
            chartData.push({
                year: year,
                principal: Math.round(yearlyPrincipal),
                interest: Math.round(yearlyInterest)
            });
        }

        setResult({
            monthlyPayment: Math.round(monthlyPayment),
            totalPayment: Math.round(totalPayment),
            totalInterest: Math.round(totalInterest),
            principalAmount: P,
            chartData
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
                        <div className="h-80 mt-6">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={result.chartData} margin={{ top: 5, right: 20, bottom: 40, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis 
                                        dataKey="year"
                                        label={{ value: 'Years', position: 'insideBottom', offset: -15, fill: '#64748b' }}
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                    />
                                    <YAxis 
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                        width={50}
                                        tickFormatter={(value) => {
                                            const symbol = formatCurrency(0, baseCurrency).replace(/[\d.,]/g, '').trim();
                                            if (value >= 1000000) {
                                                return `${symbol}${(value / 1000000).toFixed(1)}M`;
                                            } else if (value >= 1000) {
                                                return `${symbol}${(value / 1000).toFixed(0)}k`;
                                            }
                                            return `${symbol}${value}`;
                                        }}
                                    />
                                    <Tooltip 
                                        formatter={(value) => formatCurrency(value, baseCurrency)}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Bar dataKey="principal" fill="#10b981" name="Principal" />
                                    <Bar dataKey="interest" fill="#f59e0b" name="Interest" />
                                </BarChart>
                            </ResponsiveContainer>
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