import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calculator as CalcIcon, Home, TrendingUp, CreditCard, DollarSign, Car, Flame } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MortgageCalculator from "@/components/calculator/MortgageCalculator";
import MortgageRepaymentCalculator from "@/components/calculator/MortgageRepaymentCalculator";
import CompoundInterestCalculator from "@/components/calculator/CompoundInterestCalculator";
import DebtPayoffCalculator from "@/components/calculator/DebtPayoffCalculator";
import CarLoanCalculator from "@/components/calculator/CarLoanCalculator";
import FIRECalculator from "@/components/calculator/FIRECalculator";

export default function Calculator() {
    const [activeCalc, setActiveCalc] = useState("mortgage");

    const calculators = [
        { id: "mortgage", name: "Mortgage Affordability", icon: Home },
        { id: "repayment", name: "Mortgage Repayment", icon: DollarSign },
        { id: "carloan", name: "Car Loan", icon: Car },
        { id: "debt", name: "Debt Payoff", icon: CreditCard },
        { id: "compound", name: "Compound Interest", icon: TrendingUp },
        { id: "fire", name: "FIRE", icon: Flame }
    ];

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <div className="flex items-center gap-2 md:gap-3 mb-2">
                        <CalcIcon className="h-6 w-6 md:h-8 md:w-8 text-emerald-600" />
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Financial Calculators</h1>
                    </div>
                    <p className="text-sm md:text-base text-slate-500">Plan your financial future with powerful calculators</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-4 md:mb-6"
                >
                    <Tabs value={activeCalc} onValueChange={setActiveCalc}>
                        <TabsList className="bg-white border border-slate-200 p-1 grid grid-cols-2 md:grid-cols-6 w-full h-auto gap-1">
                            {calculators.map(calc => {
                                const Icon = calc.icon;
                                return (
                                    <TabsTrigger 
                                        key={calc.id} 
                                        value={calc.id}
                                        className="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 py-2 md:py-2.5 px-2 text-xs md:text-sm data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-700 whitespace-normal h-auto"
                                    >
                                        <Icon className="h-4 w-4 flex-shrink-0" />
                                        <span className="text-center leading-tight">{calc.name}</span>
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
                    {activeCalc === "carloan" && <CarLoanCalculator />}
                    {activeCalc === "fire" && <FIRECalculator />}
                </motion.div>
            </div>
        </div>
    );
}