import React, { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PropertyForm from "@/components/property/PropertyForm";
import PropertyCard from "@/components/property/PropertyCard";
import { usePropertySync } from "@/components/property/usePropertySync";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { getExchangeRates } from "@/components/utils/CurrencyConverter";
import AnimatedNumber from "@/components/utils/AnimatedNumber";

export default function Property() {
    const { baseCurrency } = useBaseCurrency();
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [fxRates, setFxRates] = useState(null);
    const modalRef = useRef(null);
    const queryClient = useQueryClient();

    useEffect(() => { getExchangeRates().then(setFxRates).catch(() => {}); }, []);

    useEffect(() => {
        if (showForm && modalRef.current) {
            modalRef.current.scrollTop = 0;
            if (window.innerWidth < 768) {
                setTimeout(() => modalRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
            }
        }
    }, [showForm]);

    const { data: user } = useQuery({
        queryKey: ["currentUser"],
        queryFn: () => base44.auth.me(),
        retry: false,
    });

    const { data: properties = [], isLoading } = useQuery({
        queryKey: ["properties", user?.email],
        queryFn: () => base44.entities.PropertyListing.filter({ created_by: user.email }),
        enabled: !!user?.email,
        staleTime: 2 * 60 * 1000,
    });

    // Auto-sync consolidated records
    usePropertySync(properties, user?.email, fxRates, baseCurrency);

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.PropertyListing.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["properties"] });
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            queryClient.invalidateQueries({ queryKey: ["assets"] });
            queryClient.invalidateQueries({ queryKey: ["liabilities"] });
            setShowForm(false);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.PropertyListing.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["properties"] });
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            queryClient.invalidateQueries({ queryKey: ["assets"] });
            queryClient.invalidateQueries({ queryKey: ["liabilities"] });
            setShowForm(false);
            setEditingItem(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.PropertyListing.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["properties"] });
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            queryClient.invalidateQueries({ queryKey: ["assets"] });
            queryClient.invalidateQueries({ queryKey: ["liabilities"] });
        },
    });

    const handleSubmit = async (data) => {
        if (editingItem) {
            await updateMutation.mutateAsync({ id: editingItem.id, data });
        } else {
            await createMutation.mutateAsync(data);
        }
    };

    const handleEdit = (property) => {
        setEditingItem(property);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (!confirm("Delete this property? This will also update your consolidated assets, liabilities, and transactions.")) return;
        deleteMutation.mutate(id);
    };

    return (
        <>
            {/* Modal */}
            <AnimatePresence>
                {showForm && (
                    <>
                        <motion.div key="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 z-40"
                            onClick={() => { setShowForm(false); setEditingItem(null); }}
                        />
                        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ paddingTop: "56px", paddingBottom: "72px" }}>
                            <motion.div key="modal" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}
                                className="w-full max-w-lg overflow-y-auto rounded-2xl shadow-2xl mx-4"
                                style={{ maxHeight: "100%" }}
                                ref={modalRef}
                            >
                                <PropertyForm
                                    initialData={editingItem}
                                    onSubmit={handleSubmit}
                                    onCancel={() => { setShowForm(false); setEditingItem(null); }}
                                />
                            </motion.div>
                        </div>
                    </>
                )}
            </AnimatePresence>

            <div className="min-h-screen bg-slate-50 p-4 lg:p-8">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900 mb-1">My Properties</h1>
                                <p className="text-slate-500">Track your real estate portfolio, financing, and returns</p>
                            </div>
                            {user && (
                                <Button onClick={() => { setEditingItem(null); setShowForm(true); }}
                                    className="bg-slate-900 hover:bg-slate-800 text-white h-11 gap-2 self-start sm:self-auto">
                                    <Plus className="h-4 w-4" /> Add Property
                                </Button>
                            )}
                        </div>
                    </motion.div>

                    {/* Summary banner */}
                    {properties.length > 0 && (() => {
                        const cur = properties[0]?.currency || "";
                        const totalNetPrice = properties.reduce((s, p) => s + (p.net_price || 0), 0);
                        const totalMarketValue = properties.reduce((s, p) => s + (p.market_price || 0), 0);
                        const totalLoans = properties.reduce((s, p) => s + (p.loan_amount || 0), 0);
                        const totalCapGain = properties.reduce((s, p) => s + ((p.market_price || 0) - (p.net_price || 0)), 0);
                        const totalInstalment = properties.reduce((s, p) => s + (p.instalment || 0), 0);
                        const totalRental = properties.reduce((s, p) => s + (p.rental || 0), 0);
                        const rois = properties.filter(p => p.net_price && p.rental).map(p => (((p.rental || 0) * 12) / p.net_price) * 100);
                        const avgRoi = rois.length > 0 ? rois.reduce((a, b) => a + b, 0) / rois.length : 0;

                        const fmt = (v) => v.toLocaleString(undefined, { maximumFractionDigits: 0 });

                        const summaryCards = [
                            { label: "Properties", numValue: properties.length, display: null, suffix: "", valueClass: "text-slate-900", bgClass: "bg-white" },
                            { label: "Total Net Value", numValue: totalNetPrice, suffix: cur, valueClass: "text-slate-900", bgClass: "bg-white" },
                            { label: "Total Market Value", numValue: totalMarketValue, suffix: cur, valueClass: "text-slate-900", bgClass: "bg-white" },
                            { label: "Total Capital Gain", numValue: totalCapGain, prefix: totalCapGain >= 0 ? "+" : "", suffix: cur, valueClass: totalCapGain >= 0 ? "text-emerald-600" : "text-rose-600", bgClass: totalCapGain >= 0 ? "bg-emerald-50" : "bg-rose-50" },
                            { label: "Total Loans", numValue: totalLoans, suffix: cur, valueClass: "text-rose-600", bgClass: "bg-rose-50" },
                            { label: "Monthly Instalment", numValue: totalInstalment, suffix: cur, valueClass: "text-slate-900", bgClass: "bg-white" },
                            { label: "Monthly Rental", numValue: totalRental, suffix: cur, valueClass: "text-emerald-600", bgClass: "bg-emerald-50" },
                            { label: "Average ROI", numValue: avgRoi, suffix: "%", isRoi: true, valueClass: "text-blue-600", bgClass: "bg-blue-50" },
                        ];
                        return (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                                {summaryCards.map((item, i) => (
                                    <motion.div
                                        key={item.label}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5, delay: i * 0.05 }}
                                        className={`${item.bgClass} border border-slate-100 rounded-2xl p-5 shadow-sm`}
                                    >
                                        <p className="text-xs font-medium text-slate-500 tracking-wide uppercase mb-2">{item.label}</p>
                                        <p className={`text-2xl font-bold tracking-tight ${item.valueClass}`}>
                                            {item.prefix || ""}
                                            {item.numValue === properties.length && item.label === "Properties"
                                                ? <AnimatedNumber value={properties.length} formatter={v => Math.round(v)} />
                                                : item.isRoi
                                                    ? <AnimatedNumber value={item.numValue} formatter={v => v.toFixed(2)} />
                                                    : <AnimatedNumber value={item.numValue} formatter={fmt} />
                                            }
                                            {" "}<span className="text-sm font-normal text-slate-400">{item.suffix}</span>
                                        </p>
                                    </motion.div>
                                ))}
                            </div>
                        );
                    })()}

                    {/* Sync notice */}
                    {properties.length > 0 && (
                        <div className="mb-6 px-4 py-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
                            <strong>Auto-synced:</strong> Rental → Transactions (income) · Instalment → Transactions (expense) · Market Price → Net Worth Assets · Loan Amount → Net Worth Liabilities
                        </div>
                    )}

                    {/* Content */}
                    {isLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}
                        </div>
                    ) : !user ? (
                        <div className="text-center py-20 text-slate-400">
                            <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                            <p className="text-lg font-medium">Sign in to track your properties</p>
                        </div>
                    ) : properties.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                            <p className="text-lg font-medium">No properties yet</p>
                            <p className="text-sm mb-6">Add your first property to start tracking its value and returns.</p>
                            <Button onClick={() => setShowForm(true)} className="bg-slate-900 hover:bg-slate-800 text-white gap-2">
                                <Plus className="h-4 w-4" /> Add Property
                            </Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {properties.map((p, i) => (
                                <PropertyCard key={p.id} property={p} index={i} onEdit={handleEdit} onDelete={handleDelete} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}