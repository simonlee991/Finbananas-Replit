import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, DollarSign, Check, Loader2, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SUPPORTED_CURRENCIES } from "@/components/utils/CurrencyConverter";
import InvestmentProductManager from "@/components/settings/InvestmentProductManager";
import PageAccessManager from "@/components/settings/PageAccessManager";

export default function Settings() {
    const [selectedCurrency, setSelectedCurrency] = useState("SGD");
    const queryClient = useQueryClient();

    const { data: user, isLoading: userLoading } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me()
    });

    const { data: settings = [], isLoading: settingsLoading } = useQuery({
        queryKey: ['userSettings', user?.email],
        queryFn: async () => {
            if (!user?.email) return [];
            return base44.entities.UserSettings.filter({ created_by: user.email });
        },
        enabled: !!user?.email
    });

    const createSettings = useMutation({
        mutationFn: (data) => base44.entities.UserSettings.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['userSettings'] });
        }
    });

    const updateSettings = useMutation({
        mutationFn: ({ id, data }) => base44.entities.UserSettings.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['userSettings'] });
        }
    });

    // Set initial currency from settings
    useEffect(() => {
        if (settings.length > 0) {
            setSelectedCurrency(settings[0].base_currency || "SGD");
        }
    }, [settings]);

    const handleSaveCurrency = async () => {
        const settingsData = {
            base_currency: selectedCurrency,
            user_email: user?.email
        };

        if (settings.length > 0) {
            // Update existing settings
            await updateSettings.mutateAsync({ 
                id: settings[0].id, 
                data: settingsData 
            });
        } else {
            // Create new settings
            await createSettings.mutateAsync(settingsData);
        }
    };

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const handleDeleteAccount = async () => {
        await base44.auth.logout();
    };

    const isLoading = userLoading || settingsLoading;
    const isSaving = createSettings.isPending || updateSettings.isPending;
    const hasChanges = settings.length === 0 || selectedCurrency !== settings[0]?.base_currency;
    const isAdmin = user?.role === 'admin';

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
                            <SettingsIcon className="h-6 w-6 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
                    </div>
                    <p className="text-slate-500">Manage your preferences</p>
                </motion.div>

                {isLoading ? (
                    <div className="bg-white rounded-2xl p-6 border border-slate-100">
                        <Skeleton className="h-8 w-48 mb-6" />
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <Skeleton key={i} className="h-20 rounded-xl" />
                            ))}
                        </div>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 border border-slate-100"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <DollarSign className="h-5 w-5 text-slate-600" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">Base Currency</h2>
                                <p className="text-sm text-slate-500">
                                    All amounts will be converted and calculated in this currency
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
                            {SUPPORTED_CURRENCIES.map((currency) => (
                                <button
                                    key={currency.code}
                                    onClick={() => setSelectedCurrency(currency.code)}
                                    className={`relative p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                                        selectedCurrency === currency.code
                                            ? "border-emerald-500 bg-emerald-50"
                                            : "border-slate-200 hover:border-slate-300"
                                    }`}
                                >
                                    {selectedCurrency === currency.code && (
                                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                                            <Check className="h-3 w-3 text-white" />
                                        </div>
                                    )}
                                    <div className="text-2xl mb-1">{currency.symbol}</div>
                                    <div className="font-semibold text-slate-900">{currency.code}</div>
                                    <div className="text-xs text-slate-500 mt-1">{currency.name}</div>
                                </button>
                            ))}
                        </div>

                        {hasChanges && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center justify-between p-4 bg-blue-50 border border-blue-100 rounded-xl"
                            >
                                <p className="text-sm text-blue-800">
                                    You have unsaved changes. Click save to apply your new base currency.
                                </p>
                                <Button
                                    onClick={handleSaveCurrency}
                                    disabled={isSaving}
                                    className="bg-emerald-500 hover:bg-emerald-600"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4 mr-2" />
                                            Save Changes
                                        </>
                                    )}
                                </Button>
                            </motion.div>
                        )}

                        {!hasChanges && settings.length > 0 && (
                            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                                <div className="flex items-center gap-2 text-emerald-800">
                                    <Check className="h-4 w-4" />
                                    <p className="text-sm font-medium">
                                        Your base currency is set to {selectedCurrency}
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 p-4 bg-slate-50 rounded-xl">
                            <h3 className="font-medium text-slate-900 mb-2">How it works:</h3>
                            <ul className="text-sm text-slate-600 space-y-1">
                                <li>• All dashboard totals and calculations will use your base currency</li>
                                <li>• You can still add transactions and assets in any currency</li>
                                <li>• Exchange rates are automatically fetched and updated hourly</li>
                                <li>• Items in other currencies will show their base currency equivalent</li>
                            </ul>
                        </div>
                    </motion.div>
                )}

                {!isLoading && isAdmin && (
                    <>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white rounded-2xl p-6 border border-slate-100 mt-6"
                        >
                            <InvestmentProductManager />
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="bg-white rounded-2xl p-6 border border-slate-100 mt-6"
                        >
                            <PageAccessManager />
                        </motion.div>
                    </>
                )}

                {/* Account Deletion */}
                {!isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 border border-red-100 mt-6"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <Trash2 className="h-5 w-5 text-red-500" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">Delete Account</h2>
                                <p className="text-sm text-slate-500">Permanently remove your account and all data</p>
                            </div>
                        </div>

                        {!showDeleteConfirm ? (
                            <Button
                                variant="outline"
                                onClick={() => setShowDeleteConfirm(true)}
                                className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete My Account
                            </Button>
                        ) : (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-xl space-y-3">
                                <div className="flex items-start gap-2">
                                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                                    <p className="text-sm text-red-800">
                                        This action cannot be undone. Please contact support to permanently delete your account and all associated data.
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowDeleteConfirm(false)}
                                        className="border-slate-200"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="bg-red-600 hover:bg-red-700 text-white"
                                        onClick={() => window.open("mailto:support@finbananas.app?subject=Account Deletion Request", "_blank")}
                                    >
                                        Contact Support
                                    </Button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </div>
        </div>
    );
}