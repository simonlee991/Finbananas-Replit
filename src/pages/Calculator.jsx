import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calculator as CalcIcon, Home, TrendingUp, CreditCard, DollarSign } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MortgageCalculator from "@/components/calculator/MortgageCalculator";
import MortgageRepaymentCalculator from "@/components/calculator/MortgageRepaymentCalculator";
import CompoundInterestCalculator from "@/components/calculator/CompoundInterestCalculator";
import DebtPayoffCalculator from "@/components/calculator/DebtPayoffCalculator";

export default function Calculator() {
    const [activeCalc, setActiveCalc] = useState("mortgage");

    const calculators = [
        { id: "mortgage", name: "Mortgage Affordability", icon: Home },
        { id: "repayment", name: "Mortgage Repayment", icon: DollarSign },
        { id: "compound", name: "Compound Interest", icon: TrendingUp },
        { id: "debt", name: "Debt Payoff", icon: CreditCard }
    ];

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <CalcIcon className="h-8 w-8 text-emerald-600" />
                        <h1 className="text-3xl font-bold text-slate-900">Financial Calculators</h1>
                    </div>
                    <p className="text-slate-500">Plan your financial future with powerful calculators</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-6"
                >
                    <Tabs value={activeCalc} onValueChange={setActiveCalc}>
                        <TabsList className="bg-white border border-slate-200 p-1 grid grid-cols-2 md:grid-cols-4 w-full">
                            {calculators.map(calc => {
                                const Icon = calc.icon;
                                return (
                                    <TabsTrigger 
                                        key={calc.id} 
                                        value={calc.id}
                                        className="flex items-center gap-2 data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-700"
                                    >
                                        <Icon className="h-4 w-4" />
                                        <span className="hidden sm:inline">{calc.name}</span>
                                        <span className="sm:hidden">{calc.name.split(' ')[0]}</span>
                                    </TabsTrigger>
                                );
                            })}
                        </TabsList>
                    </Tabs>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    {activeCalc === "mortgage" && <MortgageCalculator />}
                    {activeCalc === "repayment" && <MortgageRepaymentCalculator />}
                    {activeCalc === "compound" && <CompoundInterestCalculator />}
                    {activeCalc === "debt" && <DebtPayoffCalculator />}
                </motion.div>
            </div>
        </div>
    );
}