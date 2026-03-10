import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function CompoundInterestCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const [inputs, setInputs] = useState({
        principal: "",
        monthlyContribution: "",
        years: "10",
        annualRate: "7"
    });
    const [result, setResult] = useState(null);

    const calculate = () => {
        const P = parseFloat(inputs.principal) || 0;
        const PMT = parseFloat(inputs.monthlyContribution) || 0;
        const years = parseFloat(inputs.years) || 1;
        const r = parseFloat(inputs.annualRate) / 100 / 12;
        const n = years * 12;

        let balance = P;
        const chartData = [{ year: 0, value: P }];
        let totalContributions = P;

        for (let month = 1; month <= n; month++) {
            balance = balance * (1 + r) + PMT;
            totalContributions += PMT;
            
            if (month % 12 === 0) {
                chartData.push({
                    year: month / 12,
                    value: Math.round(balance)
                });
            }
        }

        const totalInterest = balance - totalContributions;

        setResult({
            finalBalance: Math.round(balance),
            totalContributions: Math.round(totalContributions),
            totalInterest: Math.round(totalInterest),
            chartData
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Compound Interest Calculator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label>Initial Investment ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={inputs.principal}
                            onChange={(e) => setInputs({...inputs, principal: e.target.value})}
                            placeholder="10000"
                        />
                    </div>
                    <div>
                        <Label>Monthly Contribution ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={inputs.monthlyContribution}
                            onChange={(e) => setInputs({...inputs, monthlyContribution: e.target.value})}
                            placeholder="500"
                        />
                    </div>
                    <div>
                        <Label>Time Period (years)</Label>
                        <Input
                            type="number"
                            value={inputs.years}
                            onChange={(e) => setInputs({...inputs, years: e.target.value})}
                        />
                    </div>
                    <div>
                        <Label>Annual Interest Rate (%)</Label>
                        <Input
                            type="number"
                            step="0.1"
                            value={inputs.annualRate}
                            onChange={(e) => setInputs({...inputs, annualRate: e.target.value})}
                        />
                    </div>
                </div>

                <Button onClick={calculate} className="w-full bg-emerald-600 hover:bg-emerald-700">
                    Calculate Growth
                </Button>

                {result && (
                    <div className="mt-6 space-y-4">
                        <div className="bg-emerald-50 rounded-xl p-6">
                            <p className="text-sm text-emerald-700 mb-2">Future Value</p>
                            <p className="text-3xl font-bold text-emerald-900">
                                {formatCurrency(result.finalBalance, baseCurrency)}
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">Total Contributions</p>
                                <p className="text-lg font-semibold text-slate-900">
                                    {formatCurrency(result.totalContributions, baseCurrency)}
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">Interest Earned</p>
                                <p className="text-lg font-semibold text-emerald-600">
                                    {formatCurrency(result.totalInterest, baseCurrency)}
                                </p>
                            </div>
                        </div>

                        <div className="h-64 mt-6">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={result.chartData} margin={{ left: 10, right: 20, bottom: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis 
                                        dataKey="year" 
                                        label={{ value: 'Years', position: 'insideBottom', offset: -5 }}
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                    />
                                    <YAxis 
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                        width={50}
                                        tickFormatter={(value) => {
                                            const symbol = formatCurrency(0, baseCurrency).replace(/[\d.,]/g, '').trim();
                                            if (value >= 1000000) {
                                                return `${symbol}${Math.round(value / 1000000)}M`;
                                            } else if (value >= 1000) {
                                                return `${symbol}${Math.round(value / 1000)}k`;
                                            }
                                            return `${symbol}${Math.round(value)}`;
                                        }}
                                    />
                                    <Tooltip 
                                        formatter={(value) => [formatCurrency(value, baseCurrency), "Balance"]}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}