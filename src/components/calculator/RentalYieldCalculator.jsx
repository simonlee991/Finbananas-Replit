import React, { useState } from "react";
import { motion } from "framer-motion";
import { Home, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { formatCurrency } from "@/components/utils/CurrencyConverter";

export default function RentalYieldCalculator() {
    const { baseCurrency } = useBaseCurrency();
    const [propertyPrice, setPropertyPrice] = useState("500000");
    const [monthlyRent, setMonthlyRent] = useState("2500");

    const price = parseFloat(propertyPrice) || 0;
    const rent = parseFloat(monthlyRent) || 0;
    
    const annualRent = rent * 12;
    const grossYield = price > 0 ? (annualRent / price) * 100 : 0;

    return (
        <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-slate-200">
                <CardTitle className="flex items-center gap-2 text-slate-900">
                    <Home className="h-5 w-5 text-emerald-600" />
                    Rental Yield Calculator
                </CardTitle>
                <p className="text-sm text-slate-500 mt-2">
                    Evaluate the return on investment for rental properties by calculating gross rental yield.
                    <span className="block mt-1 text-slate-600">💡 Example: You're considering a $500,000 property that rents for $2,500/month.</span>
                </p>
            </CardHeader>
            <CardContent className="p-6">
                <div className="grid gap-6">
                    <div>
                        <Label htmlFor="propertyPrice" className="text-slate-700 font-medium mb-2 block">
                            Property Net Price ({baseCurrency})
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
                            Monthly Rental ({baseCurrency})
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
                                <h3 className="text-lg font-semibold text-slate-900">Rental Yield Results</h3>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-3 border-b border-emerald-200">
                                    <span className="text-slate-600">Annual Rental Income</span>
                                    <span className="text-lg font-semibold text-slate-900">
                                        {formatCurrency(annualRent, baseCurrency)}
                                    </span>
                                </div>
                                
                                <div className="flex justify-between items-center py-3">
                                    <span className="text-slate-600">Gross Rental Yield</span>
                                    <span className="text-2xl font-bold text-emerald-600">
                                        {grossYield.toFixed(2)}%
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 p-4 bg-white rounded-lg border border-emerald-200">
                                <p className="text-xs text-slate-600 leading-relaxed">
                                    <span className="font-semibold text-slate-700">Note:</span> This calculator shows the gross rental yield (annual rent ÷ property price × 100). 
                                    Net yield would factor in expenses like maintenance, property tax, insurance, and vacancy periods.
                                </p>
                            </div>
                        </motion.div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}