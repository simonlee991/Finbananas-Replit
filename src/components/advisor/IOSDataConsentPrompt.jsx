import React from "react";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function IOSDataConsentPrompt({ onAccept, onDecline }) {
    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
            <div className="w-full max-w-md bg-white rounded-t-3xl p-6 pb-10 shadow-2xl">
                <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-6" />
                
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                        <ShieldCheck className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Data Privacy Notice</h2>
                        <p className="text-xs text-slate-500">FinBananas · Financial GPT</p>
                    </div>
                </div>

                <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                    To provide personalised AI-powered financial guidance, <strong>Financial GPT</strong> will share a summary of your financial data — including income, expenses, assets, and debts — with a third-party AI service (Base44).
                </p>

                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-5 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800">
                        This is for informational purposes only and does not constitute financial advice. No personally identifiable information (name, email, account numbers) is shared.
                    </p>
                </div>

                <div className="space-y-2">
                    <Button
                        onClick={onAccept}
                        className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-xl h-12 font-semibold"
                    >
                        Allow & Continue
                    </Button>
                    <Button
                        variant="ghost"
                        onClick={onDecline}
                        className="w-full text-slate-500 hover:text-slate-700 rounded-xl h-12"
                    >
                        Don't Allow
                    </Button>
                </div>
            </div>
        </div>
    );
}