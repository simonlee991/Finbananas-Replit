import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { Users, Target, Heart, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutUs() {
    useEffect(() => {
        document.title = "About Us - FinBananas | Your Trusted Financial Companion";
        
        // Meta description
        let metaDescription = document.querySelector('meta[name="description"]');
        if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.name = "description";
            document.head.appendChild(metaDescription);
        }
        metaDescription.content = "FinBananas is your trusted financial companion, designed to help individuals take control of their financial future with comprehensive financial management tools.";

        // Add canonical URL
        let canonicalLink = document.querySelector('link[rel="canonical"]');
        if (!canonicalLink) {
            canonicalLink = document.createElement('link');
            canonicalLink.rel = "canonical";
            document.head.appendChild(canonicalLink);
        }
        canonicalLink.href = "https://www.finbananas.com/AboutUs";

        // Open Graph tags
        const ogTags = [
            { property: 'og:type', content: 'website' },
            { property: 'og:url', content: 'https://www.finbananas.com/AboutUs' },
            { property: 'og:title', content: 'About Us - FinBananas | Your Trusted Financial Companion' },
            { property: 'og:description', content: 'FinBananas is your trusted financial companion, designed to help individuals take control of their financial future.' },
            { property: 'og:image', content: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png' },
            { property: 'twitter:card', content: 'summary_large_image' },
            { property: 'twitter:title', content: 'About Us - FinBananas | Your Trusted Financial Companion' },
            { property: 'twitter:description', content: 'FinBananas is your trusted financial companion, designed to help individuals take control of their financial future.' },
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
            "@type": "AboutPage",
            "mainEntity": {
                "@type": "Organization",
                "name": "FinBananas",
                "description": "Your trusted financial companion, designed to help individuals take control of their financial future with comprehensive financial management tools.",
                "url": "https://www.finbananas.com",
                "logo": "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png",
                "foundingDate": "2026",
                "slogan": "Your Trusted Financial Companion",
                "areaServed": "Worldwide",
                "offers": {
                    "@type": "Offer",
                    "category": "Financial Management Software",
                    "itemOffered": {
                        "@type": "SoftwareApplication",
                        "name": "FinBananas Platform",
                        "applicationCategory": "FinanceApplication",
                        "offers": {
                            "@type": "Offer",
                            "price": "0",
                            "priceCurrency": "USD"
                        }
                    }
                }
            }
        });
        document.head.appendChild(schemaScript);

        return () => {
            document.head.removeChild(schemaScript);
        };
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-slate-50 p-6">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <Users className="h-8 w-8 text-emerald-600" />
                        <h1 className="text-4xl font-bold text-slate-900">About Us</h1>
                    </div>
                    <p className="text-sm text-slate-500 mb-8">Learn more about FinBananas</p>

                    <div className="space-y-6">
                        <div className="bg-white rounded-xl p-8 shadow-sm">
                            <h2 className="text-2xl font-semibold text-slate-900 mb-4">Who We Are</h2>
                            <p className="text-slate-600 leading-relaxed">
                                FinBananas is your trusted financial companion, designed to help individuals take control of their financial future. 
                                We believe that everyone deserves access to powerful financial planning tools, regardless of their background or experience level.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl p-8 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <Target className="h-6 w-6 text-emerald-600" />
                                <h2 className="text-2xl font-semibold text-slate-900">Our Mission</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                To empower individuals with intuitive, comprehensive financial management tools that make tracking, 
                                planning, and achieving financial goals accessible to everyone. We strive to simplify complex financial 
                                decisions and provide clarity in your financial journey.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl p-8 shadow-sm">
                            <h2 className="text-2xl font-semibold text-slate-900 mb-4">What We Offer</h2>
                            <div className="space-y-3 text-slate-600">
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-600 mt-2 flex-shrink-0" />
                                    <p><strong>Comprehensive Financial Dashboard:</strong> Track your income, expenses, assets, and liabilities in one place</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-600 mt-2 flex-shrink-0" />
                                    <p><strong>Investment Tracking:</strong> Monitor your portfolio performance and discover new investment opportunities</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-600 mt-2 flex-shrink-0" />
                                    <p><strong>Financial Calculators:</strong> Plan for mortgages, retirement, compound interest, and debt payoff with our suite of calculators</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-600 mt-2 flex-shrink-0" />
                                    <p><strong>AI-Powered Advisor:</strong> Get personalized financial insights and recommendations tailored to your goals</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-600 mt-2 flex-shrink-0" />
                                    <p><strong>Multi-Currency Support:</strong> Manage finances across different currencies with real-time exchange rates</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl p-8 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <Heart className="h-6 w-6 text-emerald-600" />
                                <h2 className="text-2xl font-semibold text-slate-900">Our Values</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-600">
                                <div>
                                    <h3 className="font-semibold text-slate-900 mb-2">Transparency</h3>
                                    <p className="text-sm">We believe in clear, honest communication about your finances and our services.</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900 mb-2">Security</h3>
                                    <p className="text-sm">Your financial data is protected with industry-leading security measures.</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900 mb-2">Simplicity</h3>
                                    <p className="text-sm">Complex financial concepts made easy to understand and act upon.</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900 mb-2">Empowerment</h3>
                                    <p className="text-sm">We give you the tools and knowledge to make informed financial decisions.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-emerald-50 rounded-xl p-8">
                            <h2 className="text-2xl font-semibold text-slate-900 mb-4">Get Started Today</h2>
                            <p className="text-slate-600 mb-4">
                                Join thousands of users who have taken control of their financial future with FinBananas. 
                                Whether you're just starting your financial journey or looking to optimize your existing strategy, 
                                we're here to help every step of the way.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Button className="bg-emerald-600 hover:bg-emerald-700">
                                    <Link to={createPageUrl("Calculator")}>Try Our Calculators</Link>
                                </Button>
                                <Button variant="outline">
                                    <Link to={createPageUrl("Articles")}>Read Financial Articles</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}