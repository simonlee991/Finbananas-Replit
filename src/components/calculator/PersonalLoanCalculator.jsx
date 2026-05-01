import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";

export default function PersonalLoanCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const [loanAmount, setLoanAmount] = useState(10000);
    const [interestRate, setInterestRate] = useState(5);
    const [tenureYears, setTenureYears] = useState(3);

    const results = useMemo(() => {
        const principal = parseFloat(loanAmount) || 0;
        const annualRate = parseFloat(interestRate) || 0;
        const years = parseFloat(tenureYears) || 0;

        if (principal <= 0 || annualRate <= 0 || years <= 0) return null;

        const monthlyRate = annualRate / 100 / 12;
        const n = years * 12;

        const monthlyPayment = (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
        const totalPayment = monthlyPayment * n;
        const totalInterest = totalPayment - principal;

        return {
            monthlyPayment,
            totalPayment,
            totalInterest,
            principal,
        };
    }, [loanAmount, interestRate, tenureYears]);

    const fmt = (n) => formatCurrency(n, baseCurrency);

    const pieData = results ? [
        { name: "Principal", value: results.principal },
        { name: "Total Interest", value: results.totalInterest },
    ] : [];

    const COLORS = ["#059669", "#f59e0b"];

    return (
        <Card className="bg-white shadow-sm">
            <CardHeader>
                <CardTitle className="text-xl text-slate-900">Personal Loan Calculator</CardTitle>
                <p className="text-sm text-slate-500 mt-1">
                    Calculate your monthly repayment based on loan amount, interest rate, and tenure.
                    <span className="block mt-1 text-slate-600">💡 You borrow {formatCurrency(loanAmount || 10000, baseCurrency)} at {interestRate || 5}% interest over {tenureYears || 3} years.</span>
                </p>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label>Loan Amount ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={loanAmount}
                            onChange={e => setLoanAmount(e.target.value)}
                            min={0}
                            placeholder="e.g. 10000"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Annual Interest Rate (%)</Label>
                        <Input
                            type="number"
                            value={interestRate}
                            onChange={e => setInterestRate(e.target.value)}
                            min={0}
                            step={0.1}
                            placeholder="e.g. 5"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Tenure (Years)</Label>
                        <Input
                            type="number"
                            value={tenureYears}
                            onChange={e => setTenureYears(e.target.value)}
                            min={1}
                            max={30}
                            placeholder="e.g. 3"
                        />
                    </div>
                </div>

                {results ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-emerald-50 rounded-xl p-4 text-center">
                                <p className="text-xs text-emerald-600 font-medium uppercase tracking-wide mb-1">Monthly Payment</p>
                                <p className="text-2xl font-bold text-emerald-700">{fmt(results.monthlyPayment)}</p>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-4 text-center">
                                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">Total Principal</p>
                                <p className="text-2xl font-bold text-slate-700">{fmt(results.principal)}</p>
                            </div>
                            <div className="bg-amber-50 rounded-xl p-4 text-center">
                                <p className="text-xs text-amber-600 font-medium uppercase tracking-wide mb-1">Total Interest</p>
                                <p className="text-2xl font-bold text-amber-700">{fmt(results.totalInterest)}</p>
                            </div>
                        </div>

                        <div className="bg-slate-50 rounded-xl p-4 text-center">
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">Total Amount Payable</p>
                            <p className="text-2xl font-bold text-slate-900">{fmt(results.totalPayment)}</p>
                        </div>

                        <div>
                            <p className="text-sm font-medium text-slate-700 mb-3">Payment Breakdown</p>
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={90}
                                        dataKey="value"
                                        paddingAngle={3}
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={index} fill={COLORS[index]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(v) => fmt(v)} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </>
                ) : (
                    <div className="text-center text-slate-400 py-8">Enter valid values above to see results.</div>
                )}

                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span>
                        <strong>Note:</strong> This calculator does not account for initial processing fees, service charges, or other upfront costs that may be imposed by the service provider. In practice, such charges are common and will increase the effective cost of your loan.
                    </span>
                </div>
            </CardContent>
        </Card>
    );
}