import React, { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Articles() {
    useEffect(() => {
        document.title = "Financial Articles & Insights - FinBananas";
        
        // Meta description
        let metaDescription = document.querySelector('meta[name="description"]');
        if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.name = "description";
            document.head.appendChild(metaDescription);
        }
        metaDescription.content = "Expert financial advice, tips, and insights to help you make better money decisions. Read articles on budgeting, investing, retirement planning, and debt management.";

        // Add canonical URL
        let canonicalLink = document.querySelector('link[rel="canonical"]');
        if (!canonicalLink) {
            canonicalLink = document.createElement('link');
            canonicalLink.rel = "canonical";
            document.head.appendChild(canonicalLink);
        }
        canonicalLink.href = "https://www.finbananas.com/Articles";

        // Open Graph tags
        const ogTags = [
            { property: 'og:type', content: 'website' },
            { property: 'og:url', content: 'https://www.finbananas.com/Articles' },
            { property: 'og:title', content: 'Financial Articles & Insights - FinBananas' },
            { property: 'og:description', content: 'Expert financial advice, tips, and insights to help you make better money decisions.' },
            { property: 'og:image', content: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png' },
            { property: 'twitter:card', content: 'summary_large_image' },
            { property: 'twitter:title', content: 'Financial Articles & Insights - FinBananas' },
            { property: 'twitter:description', content: 'Expert financial advice, tips, and insights to help you make better money decisions.' },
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
            "@type": "CollectionPage",
            "name": "Financial Articles",
            "description": "Expert financial advice, tips, and insights to help you make better money decisions.",
            "url": "https://www.finbananas.com/Articles",
            "publisher": {
                "@type": "Organization",
                "name": "FinBananas",
                "logo": "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png"
            }
        });
        document.head.appendChild(schemaScript);

        return () => {
            document.head.removeChild(schemaScript);
        };
    }, []);

    const { data: articles = [], isLoading } = useQuery({
        queryKey: ['articles'],
        queryFn: () => base44.entities.Article.filter({ is_published: true }, '-published_date')
    });

    const categoryColors = {
        financial_planning: "bg-blue-100 text-blue-700",
        investing: "bg-green-100 text-green-700",
        budgeting: "bg-purple-100 text-purple-700",
        retirement: "bg-amber-100 text-amber-700",
        debt_management: "bg-red-100 text-red-700",
        general: "bg-slate-100 text-slate-700"
    };

    const categoryLabels = {
        financial_planning: "Financial Planning",
        investing: "Investing",
        budgeting: "Budgeting",
        retirement: "Retirement",
        debt_management: "Debt Management",
        general: "General"
    };

    return (
        <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ background: 'linear-gradient(160deg, #f8f4e8 0%, #fdf9f0 50%, #f0f4ff 100%)' }}>
            <div className="w-full h-2 mb-8" style={{ background: 'repeating-linear-gradient(90deg, #cc0001 0px, #cc0001 20px, #010066 20px, #010066 40px, #ffd700 40px, #ffd700 60px)' }} />
        <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <div className="inline-flex items-center gap-2 mb-4 px-4 py-1 rounded-full text-sm font-semibold" style={{ background: '#ffd700', color: '#010066' }}>
                        🇲🇾 Artikel Kewangan
                    </div>
                    <h1 className="text-4xl font-bold mb-4" style={{ color: '#010066' }}>Financial Articles & Insights</h1>
                    <p className="text-lg mb-4" style={{ color: '#4a4a6a' }}>
                        Expert advice and tips to help you master your finances
                    </p>
                    <div className="flex flex-wrap gap-3 justify-center text-sm">
                        <Link to="/Calculator" className="text-emerald-600 hover:text-emerald-700 underline">
                            🧮 Try Our Financial Calculators
                        </Link>
                        <Link to="/AboutUs" className="text-slate-600 hover:text-slate-700 underline">
                            About Us
                        </Link>
                    </div>
                </motion.div>

                {isLoading ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <Card key={i} className="animate-pulse">
                                <div className="h-48 bg-slate-200 rounded-t-lg" />
                                <CardHeader>
                                    <div className="h-4 bg-slate-200 rounded w-20 mb-2" />
                                    <div className="h-6 bg-slate-200 rounded w-full" />
                                </CardHeader>
                                <CardContent>
                                    <div className="h-4 bg-slate-200 rounded w-full mb-2" />
                                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : articles.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-slate-500 text-lg">No articles published yet. Check back soon!</p>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                    >
                        {articles.map((article, index) => (
                            <motion.div
                                key={article.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Link to={createPageUrl(`Article/${article.slug}`)}>
                                    <Card className="h-full hover:shadow-xl transition-all duration-300 cursor-pointer group overflow-hidden">
                                        {article.cover_image && (
                                            <div className="h-48 overflow-hidden">
                                                <img
                                                    src={article.cover_image}
                                                    alt={article.title}
                                                    loading="lazy"
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                            </div>
                                        )}
                                        <CardHeader className="pb-3">
                                            <Badge className={`w-fit mb-3 ${categoryColors[article.category]}`}>
                                                {categoryLabels[article.category]}
                                            </Badge>
                                            <CardTitle className="group-hover:text-emerald-600 transition-colors line-clamp-2 text-lg leading-tight">
                                                {article.title}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="pb-4">
                                            <p className="text-slate-600 text-sm leading-relaxed line-clamp-2">{article.excerpt}</p>
                                        </CardContent>
                                        <CardFooter className="pt-4 border-t border-slate-100">
                                            <div className="flex items-center justify-between w-full text-xs text-slate-500">
                                                <div className="flex items-center gap-3">
                                                    {article.published_date && (
                                                        <div className="flex items-center gap-1.5">
                                                            <Calendar className="h-3.5 w-3.5" />
                                                            <span>{format(new Date(article.published_date), 'MMM d, yyyy')}</span>
                                                        </div>
                                                    )}
                                                    {article.read_time && (
                                                        <div className="flex items-center gap-1.5">
                                                            <Clock className="h-3.5 w-3.5" />
                                                            <span>{article.read_time} min read</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <ArrowRight className="h-4 w-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </CardFooter>
                                    </Card>
                                </Link>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    );
}