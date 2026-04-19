import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";
import { useLanguage } from "@/lib/LanguageContext";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

export default function FIRECalculator() {
    const { baseCurrency } = useBaseCurrency();
    const { t } = useLanguage();
    const [currentSavings, setCurrentSavings] = useState(100000);
    const [fireTarget, setFireTarget] = useState(1000000);
    const [annualSavings, setAnnualSavings] = useState(30000);
    const [expectedReturn, setExpectedReturn] = useState(7);
    const [withdrawalRate, setWithdrawalRate] = useState(4);

    const result = useMemo(() => {
        const targetAmount = fireTarget;
        const currentAmount = currentSavings || 0;
        const yearlyContribution = annualSavings || 0;
        const returnRate = expectedReturn / 100;

        if (yearlyContribution <= 0 && currentAmount < targetAmount) {
            return {
                error: "Annual savings must be greater than 0 to reach your FIRE goal."
            };
        }

        let balance = currentAmount;
        let years = 0;
        const chartData = [{ year: 0, balance: Math.round(currentAmount), target: Math.round(targetAmount) }];

        while (balance < targetAmount && years < 100) {
            years++;
            balance = balance * (1 + returnRate) + yearlyContribution;
            chartData.push({
                year: years,
                balance: Math.round(balance),
                target: Math.round(targetAmount)
            });
        }

        if (balance < targetAmount) {
            return {
                error: "Unable to reach FIRE goal within 100 years with current parameters."
            };
        }

        const annualIncome = targetAmount * (withdrawalRate / 100);
        const totalAnnualAmount = annualIncome + yearlyContribution;
        const savingsRate = totalAnnualAmount > 0 ? (yearlyContribution / totalAnnualAmount) * 100 : 0;

        return {
            yearsToFIRE: years,
            targetAmount: Math.round(targetAmount),
            currentAmount: Math.round(currentAmount),
            annualIncome: Math.round(annualIncome),
            savingsRate: Math.round(savingsRate),
            chartData: chartData.slice(0, Math.min(years + 1, 50)),
            error: null
        };
    }, [currentSavings, fireTarget, annualSavings, expectedReturn, withdrawalRate]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('calc_fire_title')}</CardTitle>
                <p className="text-sm text-slate-500 mt-2">
                    {t('calc_fire_desc')}
                    <span className="block mt-1 text-slate-600">💡 {t('calc_fire_example', { a: formatCurrency(100000, baseCurrency).replace('.00', ''), b: formatCurrency(30000, baseCurrency).replace('.00', ''), c: formatCurrency(1000000, baseCurrency).replace('.00', '') })}</span>
                </p>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label>{t('calc_current_savings')} ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={currentSavings}
                            onChange={(e) => setCurrentSavings(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>{t('calc_fire_target')} ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={fireTarget}
                            onChange={(e) => setFireTarget(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>{t('calc_annual_savings')} ({baseCurrency})</Label>
                        <Input
                            type="number"
                            value={annualSavings}
                            onChange={(e) => setAnnualSavings(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>{t('calc_expected_return')} (% {t('calc_per_year')})</Label>
                        <Input
                            type="number"
                            step="0.1"
                            value={expectedReturn}
                            onChange={(e) => setExpectedReturn(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label>{t('calc_withdrawal_rate')} (%)</Label>
                        <Input
                            type="number"
                            step="0.1"
                            value={withdrawalRate}
                            onChange={(e) => setWithdrawalRate(Number(e.target.value))}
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
                                    <p className="text-sm text-emerald-700 mb-2">{t('calc_years_to_fi')}</p>
                                    <p className="text-3xl font-bold text-emerald-900">
                                        {result.yearsToFIRE} {result.yearsToFIRE === 1 ? t('networth_year') : t('networth_years')}
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="bg-slate-50 rounded-lg p-4">
                                        <p className="text-xs text-slate-500 mb-1">{t('calc_annual_income_fire')}</p>
                                        <p className="text-lg font-semibold text-slate-900">
                                            {formatCurrency(result.annualIncome, baseCurrency)}
                                        </p>
                                    </div>
                                    <div className="bg-slate-50 rounded-lg p-4">
                                        <p className="text-xs text-slate-500 mb-1">{t('calc_current_savings')}</p>
                                        <p className="text-lg font-semibold text-slate-900">
                                            {formatCurrency(result.currentAmount, baseCurrency)}
                                        </p>
                                    </div>
                                    <div className="bg-slate-50 rounded-lg p-4">
                                        <p className="text-xs text-slate-500 mb-1">{t('calc_savings_rate')}</p>
                                        <p className="text-lg font-semibold text-emerald-600">
                                            {result.savingsRate}%
                                        </p>
                                    </div>
                                </div>

                                <div className="h-80 mt-6">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={result.chartData} margin={{ top: 5, right: 20, bottom: 40, left: 10 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis 
                                                dataKey="year"
                                                label={{ value: 'Years', position: 'insideBottom', offset: -15, fill: '#64748b' }}
                                                tick={{ fill: '#64748b', fontSize: 12 }}
                                            />
                                            <YAxis 
                                                tick={{ fill: '#64748b', fontSize: 12 }}
                                                width={60}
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
                                            <Line type="monotone" dataKey="balance" stroke="#10b981" strokeWidth={2} name={t('calc_portfolio_balance')} dot={false} />
                                            <Line type="monotone" dataKey="target" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name={t('calc_fire_target')} dot={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>

                                <p className="text-xs text-slate-500 mt-4">*{t('calc_fire_note', { rate: withdrawalRate })}</p>
                            </>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}