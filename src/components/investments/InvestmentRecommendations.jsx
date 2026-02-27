import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, Plus, TrendingUp, Shield, Info, Mail } from "lucide-react";
import { formatCurrency, convertCurrency } from "@/components/utils/CurrencyConverter";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const investmentTypeIcons = {
    stocks: "📊",
    etf: "📈",
    unit_trust: "🏦",
    real_estate: "🏠",
    commodities: "⚡",
    bonds: "📜"
};

const riskColors = {
    low: "bg-green-100 text-green-800 border-green-200",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    high: "bg-red-100 text-red-800 border-red-200"
};

export default function InvestmentRecommendations({ financialData, onAddInvestment, baseCurrency }) {
    const [recommendations, setRecommendations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [selectedRec, setSelectedRec] = useState(null);
    const [investmentAmount, setInvestmentAmount] = useState("");
    const [adminProducts, setAdminProducts] = useState([]);

    const { data: products = [] } = useQuery({
        queryKey: ['investmentProducts'],
        queryFn: () => base44.entities.InvestmentProduct.list()
    });

    useEffect(() => {
        const loadAdminProducts = async () => {
            if (!baseCurrency || !products.length) return;

            const activeProducts = products.filter(p => p.is_active);
            
            const productsWithConversion = await Promise.all(
                activeProducts.map(async (product) => {
                    const minInBaseCurrency = await convertCurrency(
                        product.min_investment,
                        product.currency,
                        baseCurrency
                    );
                    
                    return {
                        ...product,
                        min_investment_base: minInBaseCurrency,
                        is_affordable: financialData.monthlySavings >= minInBaseCurrency
                    };
                })
            );

            const affordableProducts = productsWithConversion
                .filter(p => p.is_affordable)
                .sort((a, b) => a.min_investment_base - b.min_investment_base);

            setAdminProducts(affordableProducts);
        };

        loadAdminProducts();
    }, [products, financialData.monthlySavings, baseCurrency]);

    const getRecommendations = async () => {
        setIsLoading(true);
        
        const prompt = `You are a professional investment advisor. Based on the following financial profile, recommend 6 diverse investment options.

FINANCIAL PROFILE:
- Monthly Income: ${formatCurrency(financialData.monthlyIncome, baseCurrency)}
- Monthly Expenses: ${formatCurrency(financialData.monthlyExpenses, baseCurrency)}
- Monthly Savings: ${formatCurrency(financialData.monthlySavings, baseCurrency)}
- Savings Rate: ${financialData.savingsRate.toFixed(1)}%
- Net Worth: ${formatCurrency(financialData.netWorth, baseCurrency)}
- Base Currency: ${baseCurrency}

Provide recommendations across these categories:
1. NASDAQ/Tech Stocks (1-2 specific stocks)
2. ETFs (1 recommendation)
3. Unit Trusts/Mutual Funds (1 recommendation)
4. Real Estate Investment (REITs or property)
5. Commodities (Gold, Silver, Oil, etc.)
6. Bonds (Government or Corporate)

For each recommendation, provide:
- name: Specific investment name
- type: one of [stocks, etf, unit_trust, real_estate, commodities, bonds]
- ticker_symbol: Stock ticker or fund code (if applicable)
- min_investment: Minimum investment amount in ${baseCurrency}
- expected_return: Expected annual return percentage (realistic)
- risk_level: one of [low, medium, high]
- description: 2-3 sentences explaining why this is suitable
- key_benefits: Array of 2-3 key benefits

Return ONLY valid JSON array. No markdown, no explanations.`;

        try {
            const response = await base44.integrations.Core.InvokeLLM({
                prompt,
                add_context_from_internet: true,
                response_json_schema: {
                    type: "object",
                    properties: {
                        recommendations: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    name: { type: "string" },
                                    type: { type: "string" },
                                    ticker_symbol: { type: "string" },
                                    min_investment: { type: "number" },
                                    expected_return: { type: "number" },
                                    risk_level: { type: "string" },
                                    description: { type: "string" },
                                    key_benefits: {
                                        type: "array",
                                        items: { type: "string" }
                                    }
                                }
                            }
                        }
                    }
                }
            });

            setRecommendations(response.recommendations || []);
        } catch (error) {
            console.error("Error getting recommendations:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddToPortfolio = (rec) => {
        setSelectedRec(rec);
        setInvestmentAmount(rec.min_investment?.toString() || "");
        setShowAddDialog(true);
    };

    const confirmAddInvestment = () => {
        const amount = parseFloat(investmentAmount);
        if (!amount || amount < 0) return;

        const investmentData = {
            name: selectedRec.name,
            type: selectedRec.type,
            ticker_symbol: selectedRec.ticker_symbol,
            amount_invested: amount,
            current_value: amount,
            currency: baseCurrency,
            purchase_date: new Date().toISOString().split('T')[0],
            expected_return: selectedRec.expected_return,
            risk_level: selectedRec.risk_level,
            logo_url: selectedRec.logo_url || null,
            notes: selectedRec.description
        };

        onAddInvestment(investmentData);
        setShowAddDialog(false);
        setSelectedRec(null);
        setInvestmentAmount("");
    };

    const allRecommendations = [
        ...adminProducts.map(p => ({
            name: p.name,
            type: p.category,
            ticker_symbol: p.ticker_symbol || '',
            min_investment: p.min_investment_base,
            expected_return: p.expected_return,
            risk_level: p.risk_level,
            description: p.description || `Curated ${p.category} investment option`,
                            key_benefits: [`Expected ${p.expected_return}% annual return`, `${p.risk_level} risk profile`],
                            logo_url: p.logo_url,
                            contact_us: p.contact_us || null,
                            source: 'admin'
        })),
        ...recommendations
    ];

    return (
        <div className="space-y-6">
            {adminProducts.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-blue-50 border border-blue-200 rounded-xl p-4"
                >
                    <div className="flex items-center gap-2 text-blue-900">
                        <Shield className="h-5 w-5" />
                        <p className="text-sm font-medium">
                            {adminProducts.length} curated investment{adminProducts.length > 1 ? 's' : ''} available based on your savings
                        </p>
                    </div>
                </motion.div>
            )}

            {allRecommendations.length === 0 && !isLoading ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                >
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-violet-500/25">
                        <Sparkles className="h-10 w-10 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">
                        AI-Powered Investment Recommendations
                    </h3>
                    <p className="text-slate-500 mb-6 max-w-md mx-auto">
                        Get personalized investment recommendations based on your savings rate, 
                        risk tolerance, and financial goals.
                    </p>
                    <Button 
                        onClick={getRecommendations}
                        disabled={isLoading}
                        size="lg"
                        className="bg-violet-500 hover:bg-violet-600"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                                Analyzing Your Profile...
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-5 w-5 mr-2" />
                                Get Recommendations
                            </>
                        )}
                    </Button>
                </motion.div>
            ) : (
                <>
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900">
                                {adminProducts.length > 0 ? 'Available' : 'Recommended'} Investments
                            </h3>
                            <p className="text-sm text-slate-500">
                                {adminProducts.length > 0 && 'Curated options + '}Based on your financial profile
                            </p>
                        </div>
                        {recommendations.length === 0 && (
                            <Button 
                                onClick={getRecommendations}
                                variant="outline"
                                disabled={isLoading}
                                size="sm"
                            >
                                {isLoading ? (
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                    <Sparkles className="h-4 w-4 mr-2" />
                                )}
                                Get AI Suggestions
                            </Button>
                        )}
                        {recommendations.length > 0 && (
                            <Button 
                                onClick={getRecommendations}
                                variant="outline"
                                disabled={isLoading}
                                size="sm"
                            >
                                {isLoading ? (
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                    <Sparkles className="h-4 w-4 mr-2" />
                                )}
                                Refresh AI
                            </Button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <AnimatePresence>
                            {allRecommendations.map((rec, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-all"
                                >
                                    <div className="flex items-start gap-3 mb-3">
                                        {rec.logo_url ? (
                                            <img 
                                                src={rec.logo_url} 
                                                alt={rec.name}
                                                className="w-12 h-12 object-contain"
                                            />
                                        ) : (
                                            <span className="text-3xl">{investmentTypeIcons[rec.type] || "💰"}</span>
                                        )}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-semibold text-slate-900">{rec.name}</h4>
                                                {rec.source === 'admin' && (
                                                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                                                        Curated
                                                    </span>
                                                )}
                                            </div>
                                            {rec.ticker_symbol && (
                                                <p className="text-sm text-slate-500">{rec.ticker_symbol}</p>
                                            )}
                                        </div>
                                        <div className={`px-2 py-1 rounded-lg text-xs font-medium border ${riskColors[rec.risk_level]}`}>
                                            {rec.risk_level.toUpperCase()}
                                        </div>
                                    </div>

                                    <p className="text-sm text-slate-600 mb-4 line-clamp-3">
                                        {rec.description}
                                    </p>

                                    <div className="space-y-2 mb-4">
                                        {rec.key_benefits?.slice(0, 2).map((benefit, i) => (
                                            <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                                                <div className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5" />
                                                <span>{benefit}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-sm">
                                                <TrendingUp className="h-4 w-4 text-emerald-600" />
                                                <span className="font-medium text-slate-900">
                                                    {rec.expected_return}% p.a.
                                                </span>
                                            </div>
                                            {rec.min_investment && (
                                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                                    <Shield className="h-3 w-3" />
                                                    Min: {formatCurrency(rec.min_investment, baseCurrency)}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {rec.contact_us && (
                                                <a
                                                    href={rec.contact_us.startsWith("http") ? rec.contact_us : `mailto:${rec.contact_us}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <Button size="sm" variant="outline">
                                                        <Mail className="h-4 w-4 mr-1" />
                                                        Contact
                                                    </Button>
                                                </a>
                                            )}
                                            <Button
                                                size="sm"
                                                onClick={() => handleAddToPortfolio(rec)}
                                                className="bg-emerald-500 hover:bg-emerald-600"
                                            >
                                                <Plus className="h-4 w-4 mr-1" />
                                                Add
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </>
            )}

            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Investment to Portfolio</DialogTitle>
                    </DialogHeader>
                    {selectedRec && (
                        <div className="space-y-4 pt-4">
                            <div className="p-4 bg-slate-50 rounded-lg">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="text-2xl">{investmentTypeIcons[selectedRec.type]}</span>
                                    <div>
                                        <p className="font-semibold text-slate-900">{selectedRec.name}</p>
                                        {selectedRec.ticker_symbol && (
                                            <p className="text-sm text-slate-500">{selectedRec.ticker_symbol}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="text-sm text-slate-600">
                                    Expected Return: <span className="font-medium text-emerald-600">{selectedRec.expected_return}% p.a.</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Investment Amount ({baseCurrency})</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={investmentAmount}
                                    onChange={(e) => setInvestmentAmount(e.target.value)}
                                    placeholder={`Min: ${formatCurrency(selectedRec.min_investment || 0, baseCurrency)}`}
                                />
                                {selectedRec.min_investment && parseFloat(investmentAmount) < selectedRec.min_investment && (
                                    <p className="text-xs text-amber-600 flex items-center gap-1">
                                        <Info className="h-3 w-3" />
                                        Minimum investment is {formatCurrency(selectedRec.min_investment, baseCurrency)}
                                    </p>
                                )}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <Button
                                    variant="outline"
                                    onClick={() => setShowAddDialog(false)}
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={confirmAddInvestment}
                                    disabled={!investmentAmount || parseFloat(investmentAmount) <= 0}
                                    className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add to Portfolio
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}