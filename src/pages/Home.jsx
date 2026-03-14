import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Calculator, PieChart, Sparkles, Shield, Globe, LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    useEffect(() => {
        document.title = "FinBananas - Your Trusted Financial Companion | Personal Finance Made Simple";
        
        // Meta description
        let metaDescription = document.querySelector('meta[name="description"]');
        if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.name = "description";
            document.head.appendChild(metaDescription);
        }
        metaDescription.content = "Take control of your financial future with FinBananas. Track expenses, manage investments, plan for retirement, and achieve your financial goals with our comprehensive suite of free financial tools.";

        // Add canonical URL
        let canonicalLink = document.querySelector('link[rel="canonical"]');
        if (!canonicalLink) {
            canonicalLink = document.createElement('link');
            canonicalLink.rel = "canonical";
            document.head.appendChild(canonicalLink);
        }
        canonicalLink.href = "https://www.finbananas.com/";

        // Open Graph tags
        const ogTags = [
            { property: 'og:type', content: 'website' },
            { property: 'og:url', content: 'https://www.finbananas.com/' },
            { property: 'og:title', content: 'FinBananas - Your Trusted Financial Companion' },
            { property: 'og:description', content: 'Take control of your financial future with comprehensive financial management tools. Track expenses, manage investments, and achieve your financial goals.' },
            { property: 'og:image', content: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png' },
            { property: 'twitter:card', content: 'summary_large_image' },
            { property: 'twitter:title', content: 'FinBananas - Your Trusted Financial Companion' },
            { property: 'twitter:description', content: 'Take control of your financial future with comprehensive financial management tools.' },
            { property: 'twitter:image', content: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png' }
        ];

        const createdOgTags = ogTags.map(tag => {
            let metaTag = document.querySelector(`meta[property="${tag.property}"]`);
            if (!metaTag) {
                metaTag = document.createElement('meta');
                metaTag.setAttribute('property', tag.property);
                document.head.appendChild(metaTag);
            }
            metaTag.content = tag.content;
            return metaTag;
        });
        
        const schemaScript = document.createElement('script');
        schemaScript.type = 'application/ld+json';
        schemaScript.text = JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "FinBananas",
            "description": "Your trusted financial companion for personal finance management, investment tracking, and financial planning.",
            "url": "https://www.finbananas.com",
            "potentialAction": {
                "@type": "SearchAction",
                "target": "https://www.finbananas.com/Articles?q={search_term_string}",
                "query-input": "required name=search_term_string"
            },
            "publisher": {
                "@type": "Organization",
                "name": "FinBananas",
                "logo": {
                    "@type": "ImageObject",
                    "url": "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png"
                }
            }
        });
        document.head.appendChild(schemaScript);

        return () => {
            document.head.removeChild(schemaScript);
        };
    }, []);

    const features = [
        {
            icon: PieChart,
            title: "Track Your Net Worth",
            description: "Monitor your assets and liabilities in real-time. Get a complete picture of your financial health at a glance."
        },
        {
            icon: TrendingUp,
            title: "Manage Investments",
            description: "Track your portfolio performance, discover new opportunities, and make informed investment decisions."
        },
        {
            icon: Calculator,
            title: "Financial Calculators",
            description: "Plan for mortgages, retirement, and debt payoff with our suite of powerful, easy-to-use calculators."
        },
        {
            icon: Sparkles,
            title: "AI-Powered Insights",
            description: "Get personalized financial advice and recommendations tailored to your unique goals and situation."
        },
        {
            icon: Globe,
            title: "Multi-Currency Support",
            description: "Manage finances across different currencies with real-time exchange rates and automatic conversion."
        },
        {
            icon: Shield,
            title: "Bank-Level Security",
            description: "Your financial data is protected with industry-leading encryption and security measures."
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-slate-50">
            {/* Mobile Top Bar */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between px-4 py-3">
                    <Link to="/" className="flex items-center gap-3">
                        <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png" alt="FinBananas" className="w-9 h-9 rounded-xl" />
                        <span className="text-lg font-bold text-slate-900">FinBananas</span>
                    </Link>
                    {user ? (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => base44.auth.logout()}
                            className="text-slate-500 hover:text-slate-900"
                            title="Sign Out"
                        >
                            <LogOut className="h-5 w-5" />
                        </Button>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => base44.auth.redirectToLogin()}
                            className="text-emerald-600 hover:text-emerald-700"
                            title="Sign In"
                        >
                            Sign In
                        </Button>
                    )}
                </div>
            </div>

            {/* Hero Section */}
            <section className="relative px-6 py-20 md:py-32" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 56px + 5rem)' }}>
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6">
                            Your Trusted Financial
                            <span className="block text-emerald-600 mt-2">Companion</span>
                        </h1>
                        <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
                            Take control of your financial future with comprehensive tools to track expenses, 
                            manage investments, and achieve your financial goals.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Button 
                                size="lg" 
                                className="bg-emerald-600 hover:bg-emerald-700 text-lg px-8"
                                onClick={() => base44.auth.redirectToLogin()}
                            >
                                Get Started Free
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                            <Link to="/Articles">
                                <Button size="lg" variant="outline" className="text-lg px-8">
                                    Read Financial Articles
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="px-6 py-16 bg-white">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                            Everything You Need to Master Your Finances
                        </h2>
                        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                            Powerful tools designed to help you make informed financial decisions
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * index }}
                                    className="bg-slate-50 rounded-xl p-6 hover:shadow-lg transition-all duration-300"
                                >
                                    <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                                        <Icon className="h-6 w-6 text-emerald-600" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                        {feature.title}
                                    </h3>
                                    <p className="text-slate-600 leading-relaxed">
                                        {feature.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="px-6 py-16">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                            How FinBananas Helps You
                        </h2>
                        <p className="text-lg text-slate-600">
                            Simple steps to financial clarity
                        </p>
                    </motion.div>

                    <div className="space-y-8">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            className="flex gap-6 items-start"
                        >
                            <div className="flex-shrink-0 w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold">
                                1
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                    Track Your Financial Data
                                </h3>
                                <p className="text-slate-600 leading-relaxed">
                                    Input your income, expenses, assets, and liabilities. Our intuitive interface makes it easy to keep everything organized in one place.
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                            className="flex gap-6 items-start"
                        >
                            <div className="flex-shrink-0 w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold">
                                2
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                    Get Clear Insights
                                </h3>
                                <p className="text-slate-600 leading-relaxed">
                                    Visualize your financial health with easy-to-understand charts and metrics. See where your money goes and identify opportunities to save.
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 }}
                            className="flex gap-6 items-start"
                        >
                            <div className="flex-shrink-0 w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold">
                                3
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                    Plan Your Future
                                </h3>
                                <p className="text-slate-600 leading-relaxed">
                                    Use our calculators to plan for major purchases, retirement, or debt payoff. Get AI-powered recommendations tailored to your goals.
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.7 }}
                            className="flex gap-6 items-start"
                        >
                            <div className="flex-shrink-0 w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold">
                                4
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                    Achieve Your Goals
                                </h3>
                                <p className="text-slate-600 leading-relaxed">
                                    Track your progress toward financial milestones. Celebrate wins and adjust your strategy as your life evolves.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="px-6 py-16 bg-gradient-to-r from-emerald-600 to-emerald-700">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            Ready to Take Control of Your Finances?
                        </h2>
                        <p className="text-lg text-emerald-50 mb-8">
                            Join thousands of users who have transformed their financial future with FinBananas
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/Calculator">
                                <Button size="lg" className="bg-white text-emerald-700 hover:bg-slate-50 text-lg px-8">
                                    Try Our Free Calculators
                                    <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                            </Link>
                            <Link to="/AboutUs">
                                <Button size="lg" className="bg-white text-emerald-700 hover:bg-slate-50 text-lg px-8">
                                    Learn More About Us
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
}