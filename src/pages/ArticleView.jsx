import React, { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Calendar, ChevronRight, Link2, Check } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";

export default function ArticleView() {
    const { slug } = useParams();
    const navigate = useNavigate();

    const { data: articles = [], isLoading } = useQuery({
        queryKey: ['article', slug],
        queryFn: () => base44.entities.Article.filter({ slug, is_published: true })
    });

    const article = articles[0];

    useEffect(() => {
        if (article) {
            document.title = `${article.title} - FinBananas`;
            
            // Meta description
            let metaDescription = document.querySelector('meta[name="description"]');
            if (!metaDescription) {
                metaDescription = document.createElement('meta');
                metaDescription.name = "description";
                document.head.appendChild(metaDescription);
            }
            metaDescription.content = article.excerpt;

            // Add canonical URL
            let canonicalLink = document.querySelector('link[rel="canonical"]');
            if (!canonicalLink) {
                canonicalLink = document.createElement('link');
                canonicalLink.rel = "canonical";
                document.head.appendChild(canonicalLink);
            }
            canonicalLink.href = `https://www.finbananas.com/Article/${article.slug}`;

            // Open Graph tags
            const ogTags = [
                { property: 'og:type', content: 'article' },
                { property: 'og:url', content: `https://www.finbananas.com/Article/${article.slug}` },
                { property: 'og:title', content: article.title },
                { property: 'og:description', content: article.excerpt },
                { property: 'og:image', content: article.cover_image || 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png' },
                { property: 'article:published_time', content: article.published_date },
                { property: 'article:modified_time', content: article.updated_date },
                { property: 'twitter:card', content: 'summary_large_image' },
                { property: 'twitter:title', content: article.title },
                { property: 'twitter:description', content: article.excerpt },
                { property: 'twitter:image', content: article.cover_image || 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png' }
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
            
            // Breadcrumb schema
            const breadcrumbScript = document.createElement('script');
            breadcrumbScript.type = 'application/ld+json';
            breadcrumbScript.text = JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "Home",
                        "item": "https://www.finbananas.com"
                    },
                    {
                        "@type": "ListItem",
                        "position": 2,
                        "name": "Articles",
                        "item": "https://www.finbananas.com/Articles"
                    },
                    {
                        "@type": "ListItem",
                        "position": 3,
                        "name": article.title,
                        "item": `https://www.finbananas.com/Article/${article.slug}`
                    }
                ]
            });
            document.head.appendChild(breadcrumbScript);

            const schemaScript = document.createElement('script');
            schemaScript.type = 'application/ld+json';
            schemaScript.text = JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": article.title,
                "description": article.excerpt,
                "image": article.cover_image,
                "datePublished": article.published_date,
                "dateModified": article.updated_date,
                "author": {
                    "@type": "Organization",
                    "name": "FinBananas"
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
                document.head.removeChild(breadcrumbScript);
            };
        }
    }, [article]);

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

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="animate-pulse space-y-4">
                        <div className="h-8 bg-slate-200 rounded w-24" />
                        <div className="h-96 bg-slate-200 rounded" />
                        <div className="h-12 bg-slate-200 rounded w-3/4" />
                        <div className="h-4 bg-slate-200 rounded w-1/4" />
                        <div className="space-y-2">
                            <div className="h-4 bg-slate-200 rounded" />
                            <div className="h-4 bg-slate-200 rounded" />
                            <div className="h-4 bg-slate-200 rounded w-5/6" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="min-h-screen bg-slate-50 py-12 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-2xl font-bold text-slate-900 mb-4">Article not found</h1>
                    <Button onClick={() => navigate(-1)}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8"
            >
                {/* Breadcrumb Navigation */}
                <nav className="flex items-center gap-2 text-sm text-slate-600 mb-6" aria-label="Breadcrumb">
                    <Link to={createPageUrl("Dashboard")} className="hover:text-emerald-600 transition-colors">
                        Home
                    </Link>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                    <Link to={createPageUrl("Articles")} className="hover:text-emerald-600 transition-colors">
                        Articles
                    </Link>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-900 font-medium line-clamp-1">{article.title}</span>
                </nav>

                <article className="bg-white rounded-xl shadow-sm overflow-hidden">
                    {article.cover_image && (
                        <img
                            src={article.cover_image}
                            alt={article.title}
                            loading="lazy"
                            className="w-full h-96 object-cover"
                        />
                    )}
                    
                    <div className="p-8 lg:p-12">
                        <Badge className={`mb-4 ${categoryColors[article.category]}`}>
                            {categoryLabels[article.category]}
                        </Badge>
                        
                        <h1 className="text-4xl font-bold text-slate-900 mb-4">
                            {article.title}
                        </h1>
                        
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-8 border-b">
                            <div className="flex items-center gap-6 text-sm text-slate-500">
                                {article.published_date && (
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        {format(new Date(article.published_date), 'MMMM d, yyyy')}
                                    </div>
                                )}
                                {article.read_time && (
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4" />
                                        {article.read_time} min read
                                    </div>
                                )}
                            </div>
                            <ShareButtons article={article} />
                        </div>

                        <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-p:text-slate-700 prose-a:text-emerald-600 prose-strong:text-slate-900 prose-p:text-justify prose-headings:font-bold">
                            <ReactMarkdown
                                components={{
                                    p: ({ children }) => <p className="whitespace-pre-line mb-4">{children}</p>,
                                    h1: ({ children }) => <h1 className="text-3xl font-bold mt-8 mb-4">{children}</h1>,
                                    h2: ({ children }) => <h2 className="text-2xl font-bold mt-6 mb-3">{children}</h2>,
                                    h3: ({ children }) => <h3 className="text-xl font-bold mt-5 mb-2">{children}</h3>,
                                    h4: ({ children }) => <h4 className="text-lg font-bold mt-4 mb-2">{children}</h4>,
                                    h5: ({ children }) => <h5 className="text-base font-bold mt-3 mb-2">{children}</h5>,
                                    h6: ({ children }) => <h6 className="text-sm font-bold mt-3 mb-2">{children}</h6>,
                                    ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-1">{children}</ul>,
                                    ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-1">{children}</ol>,
                                    li: ({ children }) => <li className="ml-4">{children}</li>,
                                    blockquote: ({ children }) => <blockquote className="border-l-4 border-slate-300 pl-4 italic my-4">{children}</blockquote>,
                                    code: ({ inline, children }) => 
                                        inline 
                                            ? <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">{children}</code>
                                            : <code className="block bg-slate-100 p-4 rounded my-4 overflow-x-auto">{children}</code>,
                                    strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                                    em: ({ children }) => <em className="italic">{children}</em>,
                                    br: () => <br />
                                }}
                            >
                                {article.content}
                                </ReactMarkdown>
                                </div>

                                {/* Related Links */}
                                <div className="mt-8 pt-8 border-t">
                                <h3 className="text-lg font-semibold text-slate-900 mb-4">Explore More</h3>
                                <div className="flex flex-wrap gap-3">
                                <Link to="/Articles" className="text-emerald-600 hover:text-emerald-700 underline">
                                   ← Back to All Articles
                                </Link>
                                <Link to="/Calculator" className="text-emerald-600 hover:text-emerald-700 underline">
                                   🧮 Try Our Financial Calculators
                                </Link>
                                <Link to="/AboutUs" className="text-slate-600 hover:text-slate-700 underline">
                                   About FinBananas
                                </Link>
                                </div>
                                </div>
                                </div>
                                </article>
                                </motion.div>
                                </div>
                                );
                                }