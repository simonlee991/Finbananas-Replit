import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";

export default function DebtPayoffCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const [totalDebt, setTotalDebt] = useState(10000);
    const [interestRate, setInterestRate] = useState(15);
    const [monthlyPayment, setMonthlyPayment] = useState(300);

    const result = useMemo(() => {
        const debt = totalDebt || 0;
        const rate = interestRate / 100 / 12;
        const payment = monthlyPayment || 0;

        if (payment <= debt * rate) {
            return { error: "Monthly payment must be greater than the monthly interest to pay off debt." };
        }

        let balance = debt;
        let months = 0;
        let totalPaid = 0;

        while (balance > 0 && months < 600) {
            const interest = balance * rate;
            const principal = payment - interest;
            balance -= principal;
            totalPaid += payment;
            months++;
        }

        const totalInterest = totalPaid - debt;
        const years = Math.floor(months / 12);
        const remainingMonths = months % 12;

        return {
            months,
            years,
            remainingMonths,
            totalPaid: Math.round(totalPaid),
            totalInterest: Math.round(totalInterest),
            error: null
        };
    }, [totalDebt, interestRate, monthlyPayment]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Debt Payoff Calculator</CardTitle>
                <p className="text-sm text-slate-500 mt-2">
                    Find out how long it will take to pay off your debt and how much interest you'll pay.
                    <span className="block mt-1 text-slate-600">💡 Example: You have {formatCurrency(10000, baseCurrency).replace('.00', '')} in credit card debt at 15% APR and can pay {formatCurrency(300, baseCurrency).replace('.00', '')}/month.</span>
                </p>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <Label>Total Debt ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={totalDebt}
                            onChange={(e) => setTotalDebt(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>Interest Rate (% APR)</Label>
                        <Input
                            type="number"
                            step="0.1"
                            value={interestRate}
                            onChange={(e) => setInterestRate(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>Monthly Payment ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={monthlyPayment}
                            onChange={(e) => setMonthlyPayment(Number(e.target.value))}
                        />
                    </div>
                </div>

                {result && (
                    <div className="mt-6 space-y-4">
                        {result.error ? (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <p className="text-sm text-red-700">{result.error}</p>
                            </div>
                        ) : (
                            <>
                                <div className="bg-emerald-50 rounded-xl p-6">
                                    <p className="text-sm text-emerald-700 mb-2">Time to Pay Off</p>
                                    <p className="text-3xl font-bold text-emerald-900">
                                        {result.years > 0 && `${result.years} year${result.years > 1 ? 's' : ''}`}
                                        {result.years > 0 && result.remainingMonths > 0 && ' '}
                                        {result.remainingMonths > 0 && `${result.remainingMonths} month${result.remainingMonths > 1 ? 's' : ''}`}
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-slate-50 rounded-lg p-4">
                                        <p className="text-xs text-slate-500 mb-1">Total Amount Paid</p>
                                        <p className="text-lg font-semibold text-slate-900">
                                            {formatCurrency(result.totalPaid, baseCurrency)}
                                        </p>
                                    </div>
                                    <div className="bg-slate-50 rounded-lg p-4">
                                        <p className="text-xs text-slate-500 mb-1">Total Interest Paid</p>
                                        <p className="text-lg font-semibold text-amber-600">
                                            {formatCurrency(result.totalInterest, baseCurrency)}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-500 mt-4">
                                    *This calculation assumes a fixed interest rate and consistent monthly payments.
                                </p>
                            </>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}