import React, { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Calendar, ChevronRight, Link2, Check } from "lucide-react";
import { useState } from "react";
import { appParams } from "@/lib/app-params";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";

function ShareButtons({ article }) {
    const [copied, setCopied] = useState(false);
    const articleUrl = `https://www.finbananas.com/Article/${article.slug}`;
    // Use the Base44 backend API URL (appBaseUrl) so social crawlers
    // hit the actual function endpoint, not the React SPA
    const appBaseUrl = appParams.appBaseUrl || import.meta.env.VITE_BASE44_APP_BASE_URL || 'https://69a002fd07319414f5436caf.base44.app';
    const imageParam = article.cover_image ? `&image=${encodeURIComponent(article.cover_image)}` : '';
    const titleParam = `&title=${encodeURIComponent(article.title)}`;
    const descParam = article.excerpt ? `&desc=${encodeURIComponent(article.excerpt)}` : '';
    const shareUrl = `${appBaseUrl}/api/f/articleShare?slug=${article.slug}${imageParam}${titleParam}${descParam}`;
    const encodedUrl = encodeURIComponent(shareUrl);
    const text = encodeURIComponent(article.title);

    const handleCopy = () => {
        navigator.clipboard.writeText(articleUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 mr-1">Share:</span>
            <a
                href={`https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`}
                target="_blank" rel="noopener noreferrer"
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 hover:text-slate-900"
                title="Share on X (Twitter)"
            >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.259 5.631L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank" rel="noopener noreferrer"
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 hover:text-slate-900"
                title="Share on Facebook"
            >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </a>
            <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank" rel="noopener noreferrer"
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 hover:text-slate-900"
                title="Share on LinkedIn"
            >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            </a>
            <button
                onClick={handleCopy}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 hover:text-slate-900"
                title="Copy link"
            >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Link2 className="h-4 w-4" />}
            </button>
        </div>
    );
}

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