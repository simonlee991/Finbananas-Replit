import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Sparkles, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AdvisorChat from "@/components/advisor/AdvisorChat";
import IOSDataConsentPrompt from "@/components/advisor/IOSDataConsentPrompt";
import { useLanguage } from "@/lib/LanguageContext";

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || 
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const IOS_CONSENT_KEY = "finbananas_ios_ai_consent";

export default function Advisor() {
    const { t } = useLanguage();
    const [showIOSConsent, setShowIOSConsent] = useState(false);
    const [iosConsentGiven, setIosConsentGiven] = useState(
        () => localStorage.getItem(IOS_CONSENT_KEY) === "true"
    );

    useEffect(() => {
        document.title = "Financial Advisor - FinBananas | AI-Powered Guidance";
    }, []);

    useEffect(() => {
        if (isIOS() && !iosConsentGiven) {
            setShowIOSConsent(true);
        }
    }, [iosConsentGiven]);

    const handleIOSAccept = () => {
        localStorage.setItem(IOS_CONSENT_KEY, "true");
        setIosConsentGiven(true);
        setShowIOSConsent(false);
    };

    const handleIOSDecline = () => {
        setShowIOSConsent(false);
        window.history.back();
    };

    const { data: transactions = [], isLoading: loadingTx } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => base44.entities.Transaction.list('-date', 100)
    });

    const { data: assets = [], isLoading: loadingAssets } = useQuery({
        queryKey: ['assets'],
        queryFn: () => base44.entities.Asset.list()
    });

    const { data: liabilities = [], isLoading: loadingLiab } = useQuery({
        queryKey: ['liabilities'],
        queryFn: () => base44.entities.Liability.list()
    });

    const isLoading = loadingTx || loadingAssets || loadingLiab;

    // Calculate financial summary
    const uniqueMonths = new Set(transactions.map(tx => tx.date?.substring(0, 7))).size || 1;
    
    const monthlyIncome = transactions
        .filter(tx => tx.type === "income")
        .reduce((sum, tx) => sum + tx.amount, 0) / uniqueMonths;
    
    const monthlyExpenses = transactions
        .filter(tx => tx.type === "expense")
        .reduce((sum, tx) => sum + tx.amount, 0) / uniqueMonths;
    
    const totalAssets = assets.reduce((sum, a) => sum + (a.value || 0), 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + (l.balance || 0), 0);
    const netWorth = totalAssets - totalLiabilities;
    
    const savingsRate = monthlyIncome > 0 
        ? ((monthlyIncome - monthlyExpenses) / monthlyIncome * 100)
        : 0;
    
    const debtToIncome = monthlyIncome > 0
        ? (totalLiabilities / (monthlyIncome * 12) * 100)
        : 0;

    const assetBreakdown = assets
        .map(a => `- ${a.name} (${a.type}): $${a.value?.toFixed(2)}${a.expected_growth_rate ? ` (${a.expected_growth_rate}% growth)` : ""}`)
        .join("\n") || "No assets recorded";

    const debtBreakdown = liabilities
        .map(l => `- ${l.name} (${l.type}): $${l.balance?.toFixed(2)}${l.interest_rate ? ` at ${l.interest_rate}% APR` : ""}${l.minimum_payment ? `, min payment $${l.minimum_payment}/mo` : ""}`)
        .join("\n") || "No debts recorded";

    const financialSummary = {
        monthlyIncome,
        monthlyExpenses,
        totalAssets,
        totalLiabilities,
        netWorth,
        savingsRate,
        debtToIncome,
        assetBreakdown,
        debtBreakdown
    };

    const hasEnoughData = transactions.length > 0 || assets.length > 0 || liabilities.length > 0;

    const iosBlocked = isIOS() && !iosConsentGiven;

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            {showIOSConsent && (
                <IOSDataConsentPrompt onAccept={handleIOSAccept} onDecline={handleIOSDecline} />
            )}
            <div className="max-w-4xl mx-auto h-[calc(100vh-3rem)] flex flex-col">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
                            <Sparkles className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">Financial GPT</h1>
                            <p className="text-slate-500">{t('advisor_subtitle')}</p>
                        </div>
                    </div>
                </motion.div>

                {isLoading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                            <Skeleton className="h-16 w-16 rounded-2xl mx-auto mb-4" />
                            <Skeleton className="h-6 w-48 mx-auto mb-2" />
                            <Skeleton className="h-4 w-64 mx-auto" />
                        </div>
                    </div>
                ) : !hasEnoughData ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex-1 flex items-center justify-center"
                    >
                        <div className="text-center max-w-md">
                            <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-6">
                                <AlertCircle className="h-8 w-8 text-amber-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                {t('advisor_no_data_title')}
                            </h3>
                            <p className="text-slate-500">
                                {t('advisor_no_data_desc')}
                            </p>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col"
                    >
                        <div className="px-4 pt-3 pb-1 border-b border-amber-100 bg-amber-50 flex items-start gap-2 text-xs text-amber-800">
                                <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                                <span>
                                    <strong>Not financial advice.</strong> Responses are AI-generated (powered by Base44) for informational purposes only. For in-depth or personalised guidance, please consult a qualified financial professional.
                                </span>
                            </div>
                    {!iosBlocked && <AdvisorChat financialSummary={financialSummary} />}
                    </motion.div>
                )}
            </div>
        </div>
    );
}