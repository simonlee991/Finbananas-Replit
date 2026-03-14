import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, DollarSign, Check, Loader2, Trash2, AlertTriangle, ShieldAlert, User, MessageSquare, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import FeedbackForm from "@/components/settings/FeedbackForm";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SUPPORTED_CURRENCIES } from "@/components/utils/CurrencyConverter";

export default function Settings() {
    const [selectedCurrency, setSelectedCurrency] = useState("SGD");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        document.title = "Settings - FinBananas | Account & Preferences";
    }, []);
    const [deleteStep, setDeleteStep] = useState(1);
    const [displayName, setDisplayName] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [profileSaved, setProfileSaved] = useState(false);
    const [feedbackOpen, setFeedbackOpen] = useState(false);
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

    const updateProfile = useMutation({
        mutationFn: (data) => base44.auth.updateMe(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['currentUser'] });
            setProfileSaved(true);
            setTimeout(() => setProfileSaved(false), 2000);
        }
    });

    // Set initial values from user data
    useEffect(() => {
        if (user) {
            setDisplayName(user.display_name || "");
            setDateOfBirth(user.date_of_birth || "");
        }
    }, [user]);

    // Set initial currency from settings
    useEffect(() => {
        if (settings.length > 0) {
            setSelectedCurrency(settings[0].base_currency || "SGD");
        }
    }, [settings]);

    const handleSaveProfile = async () => {
        await updateProfile.mutateAsync({
            display_name: displayName,
            date_of_birth: dateOfBirth
        });
    };

    const profileHasChanges = displayName !== (user?.display_name || "") || dateOfBirth !== (user?.date_of_birth || "");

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


    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        // Delete all user data entities
        const email = user?.email;
        await Promise.all([
            base44.entities.Transaction.filter({ created_by: email }).then(items =>
                Promise.all(items.map(i => base44.entities.Transaction.delete(i.id)))
            ),
            base44.entities.Asset.filter({ created_by: email }).then(items =>
                Promise.all(items.map(i => base44.entities.Asset.delete(i.id)))
            ),
            base44.entities.Liability.filter({ created_by: email }).then(items =>
                Promise.all(items.map(i => base44.entities.Liability.delete(i.id)))
            ),
            base44.entities.Investment.filter({ created_by: email }).then(items =>
                Promise.all(items.map(i => base44.entities.Investment.delete(i.id)))
            ),
            base44.entities.UserSettings.filter({ created_by: email }).then(items =>
                Promise.all(items.map(i => base44.entities.UserSettings.delete(i.id)))
            ),
            base44.entities.FinancialGoal.filter({ created_by: email }).then(items =>
                Promise.all(items.map(i => base44.entities.FinancialGoal.delete(i.id)))
            ),
        ]);
        await base44.auth.logout();
    };

    const isLoading = userLoading || settingsLoading;
    const isSaving = createSettings.isPending || updateSettings.isPending;
    const hasChanges = settings.length === 0 || selectedCurrency !== settings[0]?.base_currency;
    const isAdmin = user?.role === 'admin';

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Mobile Top Bar */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between px-4 py-3">
                    <Link to="/" className="flex items-center gap-3">
                        <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png" alt="FinBananas" className="w-9 h-9 rounded-xl" />
                        <span className="text-lg font-bold text-slate-900">FinBananas</span>
                    </Link>
                    {user ? (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => base44.auth.logout()}
                            className="text-slate-500 hover:text-slate-900"
                            title="Sign Out"
                        >
                            <LogOut className="h-5 w-5" />
                        </Button>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => base44.auth.redirectToLogin()}
                            className="text-emerald-600 hover:text-emerald-700"
                            title="Sign In"
                        >
                            Sign In
                        </Button>
                    )}
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6 lg:p-8 md:pt-6" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 56px + 1.5rem)' }}>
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

                {/* Profile Section */}
                {isLoading ? (
                    <div className="bg-white rounded-2xl p-6 border border-slate-100 mb-6">
                        <Skeleton className="h-6 w-32 mb-4" />
                        <Skeleton className="h-10 w-full mb-3" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 border border-slate-100 mb-6"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <User className="h-5 w-5 text-slate-600" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">Profile</h2>
                                <p className="text-sm text-slate-500">Your personal information</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="display_name" className="text-sm font-medium text-slate-700">Name</Label>
                                <Input
                                    id="display_name"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    placeholder="Enter your name"
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="date_of_birth" className="text-sm font-medium text-slate-700">Date of Birth</Label>
                                <Input
                                    id="date_of_birth"
                                    type="date"
                                    value={dateOfBirth}
                                    onChange={(e) => setDateOfBirth(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            {profileHasChanges && (
                                <Button
                                    onClick={handleSaveProfile}
                                    disabled={updateProfile.isPending}
                                    className="bg-emerald-500 hover:bg-emerald-600"
                                >
                                    {updateProfile.isPending ? (
                                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</>
                                    ) : profileSaved ? (
                                        <><Check className="h-4 w-4 mr-2" />Saved!</>
                                    ) : (
                                        <><Check className="h-4 w-4 mr-2" />Save Profile</>
                                    )}
                                </Button>
                            )}
                        </div>
                    </motion.div>
                )}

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

                {/* Feedback Section */}
                {!isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 border border-slate-100 mt-6"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <MessageSquare className="h-5 w-5 text-slate-600" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">Feedback & Support</h2>
                                <p className="text-sm text-slate-500">Share your thoughts or report issues</p>
                            </div>
                        </div>
                        <Button
                            onClick={() => setFeedbackOpen(true)}
                            className="bg-emerald-500 hover:bg-emerald-600"
                        >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Submit Feedback
                        </Button>
                    </motion.div>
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

                        <AlertDialog onOpenChange={(open) => { if (!open) setDeleteStep(1); }}>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete My Account
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                {deleteStep === 1 ? (
                                    <>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                                                <AlertTriangle className="h-5 w-5" />
                                                Are you sure?
                                            </AlertDialogTitle>
                                            <AlertDialogDescription className="text-slate-600">
                                                This will permanently delete <span className="font-semibold text-slate-900">all your data</span> including transactions, assets, liabilities, investments, and settings. This action <span className="font-semibold text-slate-900">cannot be undone</span>.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <Button
                                                variant="destructive"
                                                onClick={() => setDeleteStep(2)}
                                            >
                                                Yes, delete my data
                                            </Button>
                                        </AlertDialogFooter>
                                    </>
                                ) : (
                                    <>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                                                <ShieldAlert className="h-5 w-5" />
                                                Final confirmation
                                            </AlertDialogTitle>
                                            <AlertDialogDescription className="text-slate-600">
                                                All your financial data will be <span className="font-semibold text-slate-900">permanently erased</span> and you will be logged out. There is no recovery after this step.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel onClick={() => setDeleteStep(1)}>Go Back</AlertDialogCancel>
                                            <Button
                                                variant="destructive"
                                                disabled={isDeleting}
                                                onClick={handleDeleteAccount}
                                            >
                                                {isDeleting ? (
                                                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Deleting...</>
                                                ) : (
                                                    <><Trash2 className="h-4 w-4 mr-2" />Delete Everything</>
                                                )}
                                            </Button>
                                        </AlertDialogFooter>
                                    </>
                                )}
                            </AlertDialogContent>
                        </AlertDialog>
                    </motion.div>
                )}

                <FeedbackForm open={feedbackOpen} onOpenChange={setFeedbackOpen} />
            </div>
        </div>
    );
}