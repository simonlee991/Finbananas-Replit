import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Loader2, User, Bot } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function AdvisorChat({ financialSummary }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const suggestedQuestions = [
        "How should I prioritize paying off my debts?",
        "What's the best investment strategy for my situation?",
        "How can I increase my savings rate?",
        "Should I focus on paying debt or investing?"
    ];

    const getAdvice = async (question) => {
        setIsLoading(true);
        setMessages(prev => [...prev, { role: "user", content: question }]);
        setInput("");

        const prompt = `You are a professional financial advisor. Based on the following financial summary, provide personalized advice.

FINANCIAL SUMMARY:
- Monthly Income: $${financialSummary.monthlyIncome.toFixed(2)}
- Monthly Expenses: $${financialSummary.monthlyExpenses.toFixed(2)}
- Monthly Savings: $${(financialSummary.monthlyIncome - financialSummary.monthlyExpenses).toFixed(2)}
- Savings Rate: ${financialSummary.savingsRate.toFixed(1)}%
- Total Assets: $${financialSummary.totalAssets.toFixed(2)}
- Total Liabilities: $${financialSummary.totalLiabilities.toFixed(2)}
- Net Worth: $${financialSummary.netWorth.toFixed(2)}
- Debt-to-Income Ratio: ${financialSummary.debtToIncome.toFixed(1)}%

ASSET BREAKDOWN:
${financialSummary.assetBreakdown}

DEBT BREAKDOWN:
${financialSummary.debtBreakdown}

USER QUESTION: ${question}

Provide specific, actionable advice. Be encouraging but realistic. Format your response with clear sections using markdown. Keep the response concise but helpful.`;

        try {
            const response = await base44.integrations.Core.InvokeLLM({
                prompt,
                add_context_from_internet: true
            });

            setMessages(prev => [...prev, { role: "assistant", content: response }]);
        } catch (error) {
            setMessages(prev => [...prev, { 
                role: "assistant", 
                content: "I apologize, but I'm having trouble generating advice right now. Please try again." 
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            getAdvice(input.trim());
        }
    };

    return (
        <div className="flex flex-col h-full">
            {messages.length === 0 ? (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 flex flex-col items-center justify-center p-8"
                >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mb-6 shadow-lg shadow-violet-500/25">
                        <Sparkles className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">
                        AI Financial Advisor
                    </h3>
                    <p className="text-slate-500 text-center max-w-md mb-8">
                        Get personalized financial advice based on your income, expenses, assets, and debts.
                    </p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                        {suggestedQuestions.map((question, idx) => (
                            <button
                                key={idx}
                                onClick={() => getAdvice(question)}
                                className="text-left p-4 rounded-xl border border-slate-200 hover:border-violet-300 hover:bg-violet-50 transition-all text-sm text-slate-600 hover:text-violet-700"
                            >
                                {question}
                            </button>
                        ))}
                    </div>
                </motion.div>
            ) : (
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    <AnimatePresence>
                        {messages.map((message, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
                            >
                                {message.role === "assistant" && (
                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                                        <Bot className="h-4 w-4 text-white" />
                                    </div>
                                )}
                                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                                    message.role === "user" 
                                        ? "bg-slate-900 text-white" 
                                        : "bg-white border border-slate-100"
                                }`}>
                                    {message.role === "user" ? (
                                        <p>{message.content}</p>
                                    ) : (
                                        <ReactMarkdown className="prose prose-sm prose-slate max-w-none">
                                            {message.content}
                                        </ReactMarkdown>
                                    )}
                                </div>
                                {message.role === "user" && (
                                    <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center flex-shrink-0">
                                        <User className="h-4 w-4 text-slate-600" />
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    
                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex gap-3"
                        >
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                                <Bot className="h-4 w-4 text-white" />
                            </div>
                            <div className="bg-white border border-slate-100 rounded-2xl px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin text-violet-500" />
                                    <span className="text-sm text-slate-500">Analyzing your finances...</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100">
                <div className="flex gap-3">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask for financial advice..."
                        className="resize-none"
                        rows={1}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                    />
                    <Button 
                        type="submit" 
                        disabled={isLoading || !input.trim()}
                        className="bg-violet-500 hover:bg-violet-600"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </form>
        </div>
    );
}