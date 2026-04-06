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
        <div className="min-h-screen p-6" style={{ background: 'linear-gradient(160deg, #f8f4e8 0%, #fdf9f0 50%, #f0f4ff 100%)' }}>
            <div className="w-full h-2 mb-6" style={{ background: 'repeating-linear-gradient(90deg, #cc0001 0px, #cc0001 20px, #010066 20px, #010066 40px, #ffd700 40px, #ffd700 60px)' }} />
        <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <Users className="h-8 w-8" style={{ color: '#cc0001' }} />
                            <h1 className="text-4xl font-bold" style={{ color: '#010066' }}>About Us</h1>
                    </div>
                    <p className="text-sm text-slate-500 mb-8">Learn more about FinBananas</p>

                    <div className="space-y-6">
                        <div className="bg-white rounded-xl p-8 shadow-sm border-l-4" style={{ borderLeftColor: '#010066' }}>
                            <h2 className="text-2xl font-semibold mb-4" style={{ color: '#010066' }}>Who We Are</h2>
                            <p className="text-slate-600 leading-relaxed">
                                FinBananas is your trusted financial companion, designed to help individuals take control of their financial future. 
                                We believe that everyone deserves access to powerful financial planning tools, regardless of their background or experience level.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl p-8 shadow-sm border-l-4" style={{ borderLeftColor: '#cc0001' }}>
                            <div className="flex items-center gap-3 mb-4">
                                <Target className="h-6 w-6" style={{ color: '#cc0001' }} />
                                <h2 className="text-2xl font-semibold" style={{ color: '#010066' }}>Our Mission</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                To empower individuals with intuitive, comprehensive financial management tools that make tracking, 
                                planning, and achieving financial goals accessible to everyone. We strive to simplify complex financial 
                                decisions and provide clarity in your financial journey.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl p-8 shadow-sm border-l-4" style={{ borderLeftColor: '#ffd700' }}>
                            <h2 className="text-2xl font-semibold mb-4" style={{ color: '#010066' }}>What We Offer</h2>
                            <div className="space-y-3 text-slate-600">
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: '#010066' }} />
                                    <p><strong>Comprehensive Financial Dashboard:</strong> Track your income, expenses, assets, and liabilities in one place</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: '#010066' }} />
                                    <p><strong>Investment Tracking:</strong> Monitor your portfolio performance and discover new investment opportunities</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: '#010066' }} />
                                    <p><strong>Financial Calculators:</strong> Plan for mortgages, retirement, compound interest, and debt payoff with our suite of calculators</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: '#010066' }} />
                                    <p><strong>AI-Powered Advisor:</strong> Get personalized financial insights and recommendations tailored to your goals</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: '#010066' }} />
                                    <p><strong>Multi-Currency Support:</strong> Manage finances across different currencies with real-time exchange rates</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl p-8 shadow-sm border-l-4" style={{ borderLeftColor: '#010066' }}>
                            <div className="flex items-center gap-3 mb-4">
                                <Heart className="h-6 w-6" style={{ color: '#cc0001' }} />
                                <h2 className="text-2xl font-semibold" style={{ color: '#010066' }}>Our Values</h2>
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

                        <div className="rounded-xl p-8" style={{ background: 'linear-gradient(135deg, #010066 0%, #cc0001 100%)' }}>
                            <h2 className="text-2xl font-semibold text-white mb-4">Get Started Today</h2>
                            <p className="mb-4" style={{ color: '#ffd700' }}>
                                Join Malaysians who have taken control of their financial future with FinBananas. 
                                Whether you're just starting your financial journey or looking to optimize your existing strategy, 
                                we're here to help every step of the way.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Button className="font-bold" style={{ background: '#ffd700', color: '#010066' }}>
                                    <Link to={createPageUrl("Calculator")}>Try Our Calculators</Link>
                                </Button>
                                <Button variant="outline" style={{ color: '#000000', borderColor: '#ffd700' }} className="hover:bg-yellow-400 hover:text-blue-900"> className="hover:bg-yellow-400 hover:text-blue-900">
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