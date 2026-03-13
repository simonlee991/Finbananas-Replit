import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Calendar } from "lucide-react";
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
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="mb-6"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Articles
                </Button>

                <article className="bg-white rounded-xl shadow-sm overflow-hidden">
                    {article.cover_image && (
                        <img
                            src={article.cover_image}
                            alt={article.title}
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
                        
                        <div className="flex items-center gap-6 text-sm text-slate-500 mb-8 pb-8 border-b">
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

                        <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-p:text-slate-700 prose-a:text-emerald-600 prose-strong:text-slate-900 prose-p:text-justify">
                            <ReactMarkdown
                                components={{
                                    p: ({ children }) => <p className="whitespace-pre-wrap">{children}</p>
                                }}
                            >
                                {article.content}
                            </ReactMarkdown>
                        </div>
                    </div>
                </article>
            </motion.div>
        </div>
    );
}