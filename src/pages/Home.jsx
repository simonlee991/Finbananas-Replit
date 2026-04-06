import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calculator, PieChart, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Home() {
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
            icon: Calculator,
            title: "Financial Calculators",
            description: "Plan for mortgages, retirement, and debt payoff with our suite of powerful, easy-to-use calculators."
        },
        {
            icon: Sparkles,
            title: "AI-Powered Insights",
            description: "Get personalized financial advice and recommendations tailored to your unique goals and situation."
        }
    ];

    const steps = [
        {
            num: "1",
            color: "bg-red-600",
            title: "Track Your Financial Data",
            desc: "Input your income, expenses, assets, and liabilities. Our intuitive interface makes it easy to keep everything organized in one place."
        },
        {
            num: "2",
            color: "bg-blue-800",
            title: "Get Clear Insights",
            desc: "Visualize your financial health with easy-to-understand charts and metrics. See where your money goes and identify opportunities to save."
        },
        {
            num: "3",
            color: "bg-yellow-500",
            title: "Plan Your Future",
            desc: "Use our calculators to plan for major purchases, retirement, or debt payoff. Get AI-powered recommendations tailored to your goals."
        },
        {
            num: "4",
            color: "bg-red-600",
            title: "Achieve Your Goals",
            desc: "Track your progress toward financial milestones. Celebrate wins and adjust your strategy as your life evolves."
        }
    ];

    return (
        <div className="min-h-screen" style={{ background: 'linear-gradient(160deg, #f8f4e8 0%, #fdf9f0 50%, #f0f4ff 100%)' }}>

            {/* Batik-inspired decorative SVG banner strip */}
            <div className="w-full h-3" style={{ background: 'repeating-linear-gradient(90deg, #cc0001 0px, #cc0001 20px, #010066 20px, #010066 40px, #ffd700 40px, #ffd700 60px)' }} />

            {/* Hero Section */}
            <section className="relative px-6 py-20 md:py-32 overflow-hidden">
                {/* Decorative batik-inspired circles */}
                <div className="absolute top-10 right-10 w-64 h-64 rounded-full opacity-5" style={{ background: 'radial-gradient(circle, #010066, transparent)', border: '3px solid #010066' }} />
                <div className="absolute bottom-10 left-10 w-48 h-48 rounded-full opacity-5" style={{ background: 'radial-gradient(circle, #cc0001, transparent)', border: '3px solid #cc0001' }} />
                <div className="absolute top-1/2 right-1/4 w-32 h-32 rounded-full opacity-5" style={{ border: '3px solid #ffd700' }} />

                <div className="max-w-6xl mx-auto relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        {/* Malaysian crescent & star motif */}
                        <div className="flex items-center justify-center gap-3 mb-6">
                            <span className="text-4xl">🌙</span>
                            <span className="text-2xl font-bold tracking-widest uppercase" style={{ color: '#010066', letterSpacing: '0.3em' }}>Malaysia Boleh</span>
                            <span className="text-4xl">⭐</span>
                        </div>

                        <h1 className="text-4xl md:text-6xl font-bold mb-6" style={{ color: '#010066' }}>
                            Your Trusted Financial
                            <span className="block mt-2" style={{ color: '#cc0001' }}>Companion</span>
                        </h1>
                        <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto leading-relaxed" style={{ color: '#4a4a6a' }}>
                            From KL to Kota Kinabalu — take control of your financial future with tools built for Malaysians. 
                            Track expenses, manage investments, and achieve your financial goals.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Button
                                size="lg"
                                className="text-lg px-8 text-white font-bold shadow-lg"
                                style={{ background: '#cc0001' }}
                                onClick={() => base44.auth.redirectToLogin()}
                            >
                                Mulakan Sekarang
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                            <Link to="/Articles">
                                <Button size="lg" variant="outline" className="text-lg px-8 font-semibold border-2" style={{ borderColor: '#010066', color: '#010066' }}>
                                    Read Financial Articles
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Decorative woven strip */}
            <div className="w-full overflow-hidden">
                <svg viewBox="0 0 1440 30" preserveAspectRatio="none" className="w-full h-8">
                    <path d="M0,15 Q180,0 360,15 Q540,30 720,15 Q900,0 1080,15 Q1260,30 1440,15 L1440,30 L0,30 Z" fill="#010066" opacity="0.08"/>
                    <path d="M0,20 Q180,5 360,20 Q540,35 720,20 Q900,5 1080,20 Q1260,35 1440,20 L1440,30 L0,30 Z" fill="#cc0001" opacity="0.06"/>
                </svg>
            </div>

            {/* Features Grid */}
            <section className="px-6 py-16 bg-white">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-center mb-12"
                    >
                        <div className="inline-block mb-3 px-4 py-1 rounded-full text-sm font-semibold" style={{ background: '#ffd700', color: '#010066' }}>
                            🇲🇾 Direka Untuk Malaysia
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: '#010066' }}>
                            Everything You Need to Master Your Finances
                        </h2>
                        <p className="text-lg max-w-2xl mx-auto" style={{ color: '#4a4a6a' }}>
                            Powerful tools designed to help you make informed financial decisions
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            const iconBgs = ['bg-red-50', 'bg-blue-50', 'bg-yellow-50'];
                            const iconColors = ['text-red-600', 'text-blue-800', 'text-yellow-600'];
                            const borderColors = ['border-red-200', 'border-blue-200', 'border-yellow-200'];
                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * index }}
                                    className={`rounded-xl p-6 hover:shadow-lg transition-all duration-300 border-2 ${borderColors[index]} bg-white`}
                                >
                                    <div className={`w-12 h-12 ${iconBgs[index]} rounded-lg flex items-center justify-center mb-4`}>
                                        <Icon className={`h-6 w-6 ${iconColors[index]}`} />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2" style={{ color: '#010066' }}>
                                        {feature.title}
                                    </h3>
                                    <p className="leading-relaxed" style={{ color: '#4a4a6a' }}>
                                        {feature.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="px-6 py-16" style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #fff8e8 100%)' }}>
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: '#010066' }}>
                            How FinBananas Helps You
                        </h2>
                        <p className="text-lg" style={{ color: '#4a4a6a' }}>Simple steps to financial clarity — Langkah demi langkah</p>
                    </motion.div>

                    <div className="space-y-8">
                        {steps.map((step, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 + index * 0.1 }}
                                className="flex gap-6 items-start bg-white rounded-xl p-5 shadow-sm border border-slate-100"
                            >
                                <div className={`flex-shrink-0 w-10 h-10 ${step.color} text-white rounded-full flex items-center justify-center font-bold shadow-md`}>
                                    {step.num}
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold mb-2" style={{ color: '#010066' }}>
                                        {step.title}
                                    </h3>
                                    <p className="leading-relaxed" style={{ color: '#4a4a6a' }}>
                                        {step.desc}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section — Malaysian flag gradient */}
            <section className="px-6 py-16 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #010066 0%, #0a0a8a 50%, #cc0001 100%)' }}>
                {/* Decorative crescent */}
                <div className="absolute top-6 right-12 text-6xl opacity-20">🌙</div>
                <div className="absolute bottom-6 left-12 text-4xl opacity-10">⭐</div>
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                    >
                        {/* Gold banner */}
                        <div className="inline-block mb-6 px-5 py-2 rounded-full font-bold text-sm" style={{ background: '#ffd700', color: '#010066' }}>
                            🇲🇾 Malaysia Boleh — We Can Do It!
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            Ready to Take Control of Your Finances?
                        </h2>
                        <p className="text-lg mb-8" style={{ color: '#ffd700' }}>
                            Join Malaysians who have transformed their financial future with FinBananas
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/Calculator">
                                <Button size="lg" className="text-lg px-8 font-bold" style={{ background: '#ffd700', color: '#010066' }}>
                                    Try Our Free Calculators
                                    <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                            </Link>
                            <Link to="/AboutUs">
                                <Button size="lg" variant="outline" className="text-lg px-8 text-white border-white hover:bg-white hover:text-blue-900">
                                    Learn More About Us
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Bottom stripe */}
            <div className="w-full h-3" style={{ background: 'repeating-linear-gradient(90deg, #ffd700 0px, #ffd700 20px, #cc0001 20px, #cc0001 40px, #010066 40px, #010066 60px)' }} />
        </div>
    );
}