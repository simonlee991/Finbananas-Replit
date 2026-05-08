import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shield, Globe, Lock, Loader2 } from "lucide-react";

const ALL_PAGES = [
    { name: "Dashboard", label: "Dashboard" },
    { name: "Transactions", label: "Transactions" },
    { name: "NetWorth", label: "Net Worth" },
    { name: "Investments", label: "Stocks" },
    { name: "Property", label: "Property" },
    { name: "Products", label: "Products" },
    { name: "Calculator", label: "Calculator" },
    { name: "Advisor", label: "Advisor" },
    { name: "Settings", label: "Settings" },
];

export default function PageAccessManager() {
    const queryClient = useQueryClient();

    const { data: accessRecords = [], isLoading } = useQuery({
        queryKey: ['pageAccess'],
        queryFn: () => base44.entities.PageAccess.list()
    });

    const upsertAccess = useMutation({
        mutationFn: async ({ pageName, isPublic }) => {
            const existing = accessRecords.find(r => r.page_name === pageName);
            if (existing) {
                return base44.entities.PageAccess.update(existing.id, { is_public: isPublic });
            } else {
                return base44.entities.PageAccess.create({ page_name: pageName, is_public: isPublic });
            }
        },
        onMutate: async ({ pageName, isPublic }) => {
            await queryClient.cancelQueries({ queryKey: ['pageAccess'] });
            const previous = queryClient.getQueryData(['pageAccess']);
            queryClient.setQueryData(['pageAccess'], old => {
                const exists = old.find(r => r.page_name === pageName);
                if (exists) return old.map(r => r.page_name === pageName ? { ...r, is_public: isPublic } : r);
                return [...old, { page_name: pageName, is_public: isPublic, id: `temp_${Date.now()}` }];
            });
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['pageAccess'], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pageAccess'] })
    });

    const getIsPublic = (pageName) => {
        const record = accessRecords.find(r => r.page_name === pageName);
        return record?.is_public ?? false;
    };

    return (
        <div>
            <div className="flex items-center gap-3 mb-6">
                <Shield className="h-5 w-5 text-slate-600" />
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">Page Access Control</h2>
                    <p className="text-sm text-slate-500">Control which pages regular users can access</p>
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                </div>
            ) : (
                <div className="space-y-3">
                    {ALL_PAGES.map((page) => {
                        const isPublic = getIsPublic(page.name);
                        const isPending = upsertAccess.isPending && upsertAccess.variables?.pageName === page.name;
                        return (
                            <div
                                key={page.name}
                                className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50"
                            >
                                <div className="flex items-center gap-3">
                                    {isPublic
                                        ? <Globe className="h-4 w-4 text-emerald-500" />
                                        : <Lock className="h-4 w-4 text-slate-400" />
                                    }
                                    <span className="font-medium text-slate-800">{page.label}</span>
                                </div>
                                <button
                                    disabled={isPending}
                                    onClick={() => upsertAccess.mutate({ pageName: page.name, isPublic: !isPublic })}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                                        isPublic ? 'bg-emerald-500' : 'bg-slate-300'
                                    } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                            isPublic ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            <p className="mt-4 text-xs text-slate-400">
                Admins always have access to all pages regardless of these settings.
            </p>
        </div>
    );
}