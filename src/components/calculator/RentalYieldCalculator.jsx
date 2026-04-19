import React, { useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";
import { useLanguage } from "@/lib/LanguageContext";

export default function RentalYieldCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const { t } = useLanguage();
    const [propertyPrice, setPropertyPrice] = useState("500000");
    const [monthlyRent, setMonthlyRent] = useState("2500");

    const price = parseFloat(propertyPrice) || 0;
    const rent = parseFloat(monthlyRent) || 0;
    
    const annualRent = rent * 12;
    const grossYield = price > 0 ? (annualRent / price) * 100 : 0;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('calc_rental_title')}</CardTitle>
                <p className="text-sm text-slate-500 mt-2">
                    {t('calc_rental_desc')}
                    <span className="block mt-1 text-slate-600">💡 {t('calc_rental_example', { a: formatCurrency(500000, baseCurrency).replace('.00', ''), b: formatCurrency(2500, baseCurrency).replace('.00', '') })}</span>
                </p>
            </CardHeader>
            <CardContent className="p-6">
                <div className="grid gap-6">
                    <div>
                        <Label htmlFor="propertyPrice" className="text-slate-700 font-medium mb-2 block">
                            {t('calc_property_price')} ({baseCurrency})
                        </Label>
                        <Input
                            id="propertyPrice"
                            type="number"
                            placeholder="e.g., 500000"
                            value={propertyPrice}
                            onChange={(e) => setPropertyPrice(e.target.value)}
                            className="border-slate-300"
                        />
                    </div>

                    <div>
                        <Label htmlFor="monthlyRent" className="text-slate-700 font-medium mb-2 block">
                            {t('calc_monthly_rental')} ({baseCurrency})
                        </Label>
                        <Input
                            id="monthlyRent"
                            type="number"
                            placeholder="e.g., 2500"
                            value={monthlyRent}
                            onChange={(e) => setMonthlyRent(e.target.value)}
                            className="border-slate-300"
                        />
                    </div>

                    {price > 0 && rent > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-6 p-6 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200"
                        >
                            <div className="flex items-center gap-2 mb-4">
                                <TrendingUp className="h-5 w-5 text-emerald-600" />
                                <h3 className="text-lg font-semibold text-slate-900">{t('calc_rental_results')}</h3>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-3 border-b border-emerald-200">
                                    <span className="text-slate-600">{t('calc_annual_rental_income')}</span>
                                    <span className="text-lg font-semibold text-slate-900">
                                        {formatCurrency(annualRent, baseCurrency)}
                                    </span>
                                </div>
                                
                                <div className="flex justify-between items-center py-3">
                                    <span className="text-slate-600">{t('calc_gross_yield')}</span>
                                    <span className="text-2xl font-bold text-emerald-600">
                                        {grossYield.toFixed(2)}%
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 p-4 bg-white rounded-lg border border-emerald-200">
                                <p className="text-xs text-slate-600 leading-relaxed">
                                    <span className="font-semibold text-slate-700">{t('networth_note_label')}:</span> {t('calc_rental_note')}
                                </p>
                            </div>
                        </motion.div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}