import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import InvestmentProductManager from "@/components/settings/InvestmentProductManager";
import PageAccessManager from "@/components/settings/PageAccessManager";
import UserExportButton from "@/components/admin/UserExportButton";
import ArticleManager from "@/components/admin/ArticleManager";
import FinancialProductManager from "@/components/admin/FinancialProductManager";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminConfig() {
    const { data: user, isLoading } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me()
    });

    const isAdmin = user?.role === 'admin';

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
                <div className="max-w-4xl mx-auto space-y-4">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-64 w-full rounded-2xl" />
                    <Skeleton className="h-64 w-full rounded-2xl" />
                </div>
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="text-center">
                    <ShieldCheck className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-slate-700 mb-2">Access Restricted</h2>
                    <p className="text-slate-500">This page is only accessible to administrators.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-xl bg-slate-900">
                            <ShieldCheck className="h-6 w-6 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900">Admin Configuration</h1>
                    </div>
                    <p className="text-slate-500">Manage articles, investment products and page access control</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl p-6 border border-slate-100 mb-6"
                >
                    <UserExportButton />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 }}
                    className="bg-white rounded-2xl p-6 border border-slate-100 mb-6"
                >
                    <ArticleManager />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="bg-white rounded-2xl p-6 border border-slate-100 mb-6"
                >
                    <InvestmentProductManager />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.17 }}
                    className="bg-white rounded-2xl p-6 border border-slate-100 mb-6"
                >
                    <FinancialProductManager />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl p-6 border border-slate-100"
                >
                    <PageAccessManager />
                </motion.div>
            </div>
        </div>
    );
}