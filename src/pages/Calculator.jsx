import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calculator as CalcIcon, Home, TrendingUp, CreditCard, DollarSign, Building2, Flame } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MortgageCalculator from "@/components/calculator/MortgageCalculator";
import MortgageRepaymentCalculator from "@/components/calculator/MortgageRepaymentCalculator";
import CompoundInterestCalculator from "@/components/calculator/CompoundInterestCalculator";
import PersonalLoanCalculator from "@/components/calculator/PersonalLoanCalculator";
import RentalYieldCalculator from "@/components/calculator/RentalYieldCalculator";
import FIRECalculator from "@/components/calculator/FIRECalculator";
import { useLanguage } from "@/lib/LanguageContext";

export default function Calculator() {
    const { t } = useLanguage();
    const [activeCalc, setActiveCalc] = useState("mortgage");

    // Add structured data for SEO
    useEffect(() => {
        const structuredData = {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "FinBananas Financial Calculators",
            "applicationCategory": "FinanceApplication",
            "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
            },
            "description": "Free online financial calculators including mortgage affordability, mortgage repayment, rental yield, debt payoff, compound interest, and FIRE (Financial Independence Retire Early) calculators.",
            "featureList": [
                "Mortgage Affordability Calculator",
                "Mortgage Repayment Calculator",
                "Rental Yield Calculator",
                "Debt Payoff Calculator",
                "Compound Interest Calculator",
                "FIRE Calculator"
            ],
            "screenshot": "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png"
        };

        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.text = JSON.stringify(structuredData);
        document.head.appendChild(script);

        // Update page title and meta description
        document.title = "Free Financial Calculators - Mortgage, Car Loan, FIRE & More | FinBananas";
        
        let metaDescription = document.querySelector('meta[name="description"]');
        if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.name = "description";
            document.head.appendChild(metaDescription);
        }
        metaDescription.content = "Free online financial calculators for mortgage affordability, mortgage repayment, rental yield, debt payoff, compound interest, and FIRE calculations. Plan your financial future today.";

        // Add canonical URL
        let canonicalLink = document.querySelector('link[rel="canonical"]');
        if (!canonicalLink) {
            canonicalLink = document.createElement('link');
            canonicalLink.rel = "canonical";
            document.head.appendChild(canonicalLink);
        }
        canonicalLink.href = "https://www.finbananas.com/Calculator";

        return () => {
            document.head.removeChild(script);
        };
    }, []);

    const calculators = [
        { id: "mortgage", nameKey: "calculator_mortgage", icon: Home },
        { id: "repayment", nameKey: "calculator_repayment", icon: DollarSign },
        { id: "rental", nameKey: "calculator_rental", icon: Building2 },
        { id: "debt", nameKey: "calculator_debt", icon: CreditCard },
        { id: "compound", nameKey: "calculator_compound", icon: TrendingUp },
        { id: "fire", nameKey: "calculator_fire", icon: Flame }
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
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{t('calculator_title')}</h1>
                    </div>
                    <p className="text-sm md:text-base text-slate-500">{t('calculator_subtitle')}</p>
                    <div className="mt-4 flex flex-wrap gap-3 text-sm">
                        <Link to="/Articles" className="text-emerald-600 hover:text-emerald-700 underline">
                            {t('calculator_articles')}
                        </Link>
                        <Link to="/AboutUs" className="text-slate-600 hover:text-slate-700 underline">
                            {t('calculator_about')}
                        </Link>
                    </div>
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
                                        <span className="text-center leading-tight">{t(calc.nameKey)}</span>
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
                    {activeCalc === "debt" && <PersonalLoanCalculator />}
                    {activeCalc === "rental" && <RentalYieldCalculator />}
                    {activeCalc === "fire" && <FIRECalculator />}
                </motion.div>
            </div>
        </div>
    );
}