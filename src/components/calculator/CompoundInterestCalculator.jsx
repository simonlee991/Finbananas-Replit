import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";
import { useLanguage } from "@/lib/LanguageContext";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function CompoundInterestCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const { t } = useLanguage();
    const [principal, setPrincipal] = useState(10000);
    const [monthlyContribution, setMonthlyContribution] = useState(500);
    const [years, setYears] = useState(10);
    const [annualRate, setAnnualRate] = useState(7);

    const result = useMemo(() => {
        const P = principal || 0;
        const PMT = monthlyContribution || 0;
        const y = years || 1;
        const r = annualRate / 100 / 12;
        const n = y * 12;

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

        return {
            finalBalance: Math.round(balance),
            totalContributions: Math.round(totalContributions),
            totalInterest: Math.round(totalInterest),
            chartData
        };
    }, [principal, monthlyContribution, years, annualRate]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('calc_compound_title')}</CardTitle>
                <p className="text-sm text-slate-500 mt-2">
                    {t('calc_compound_desc')}
                    <span className="block mt-1 text-slate-600">💡 {t('calc_compound_example', { a: formatCurrency(10000, baseCurrency).replace('.00', ''), b: formatCurrency(500, baseCurrency).replace('.00', '') })}</span>
                </p>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label>{t('calc_initial_investment')} ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={principal}
                            onChange={(e) => setPrincipal(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>{t('calc_monthly_contribution')} ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={monthlyContribution}
                            onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>{t('calc_time_period')}</Label>
                        <Input
                            type="number"
                            value={years}
                            onChange={(e) => setYears(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>{t('calc_annual_rate')} (%)</Label>
                        <Input
                            type="number"
                            step="0.1"
                            value={annualRate}
                            onChange={(e) => setAnnualRate(Number(e.target.value))}
                        />
                    </div>
                </div>

                {result && (
                    <div className="mt-6 space-y-4">
                        <div className="bg-emerald-50 rounded-xl p-6">
                            <p className="text-sm text-emerald-700 mb-2">{t('calc_future_value')}</p>
                            <p className="text-3xl font-bold text-emerald-900">
                                {formatCurrency(result.finalBalance, baseCurrency)}
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">{t('calc_total_contributions')}</p>
                                <p className="text-lg font-semibold text-slate-900">
                                    {formatCurrency(result.totalContributions, baseCurrency)}
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4">
                                <p className="text-xs text-slate-500 mb-1">{t('calc_interest_earned')}</p>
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
                                        formatter={(value) => [formatCurrency(value, baseCurrency), t('calc_balance')]}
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