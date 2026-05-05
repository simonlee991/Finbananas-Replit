import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, DollarSign, Check, Loader2, Trash2, AlertTriangle, ShieldAlert, User, MessageSquare, Languages, Bell, LogOut } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import FeedbackForm from "@/components/settings/FeedbackForm";
import GoogleDriveConnector from "@/components/settings/GoogleDriveConnector";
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
    const { language, setLanguage, t } = useLanguage();
    const navigate = useNavigate();
    const [selectedCurrency, setSelectedCurrency] = useState("SGD");
    const [isDeleting, setIsDeleting] = useState(false);
    const [newsletterEnabled, setNewsletterEnabled] = useState(false);
    const [newsletterFrequency, setNewsletterFrequency] = useState('monthly');
    const [newsletterSaved, setNewsletterSaved] = useState(false);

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
        queryFn: () => base44.auth.me(),
        retry: false
    });

    // Redirect unauthenticated users to home
    useEffect(() => {
        if (!userLoading && !user) {
            navigate("/", { replace: true });
        }
    }, [user, userLoading, navigate]);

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
        onMutate: async (newData) => {
            await queryClient.cancelQueries({ queryKey: ['userSettings'] });
            const previous = queryClient.getQueryData(['userSettings', user?.email]);
            queryClient.setQueryData(['userSettings', user?.email], old => [
                ...(old || []),
                { ...newData, id: `temp_${Date.now()}` }
            ]);
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['userSettings', user?.email], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userSettings'] }),
    });

    const updateSettings = useMutation({
        mutationFn: ({ id, data }) => base44.entities.UserSettings.update(id, data),
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: ['userSettings'] });
            const previous = queryClient.getQueryData(['userSettings', user?.email]);
            queryClient.setQueryData(['userSettings', user?.email], old =>
                (old || []).map(s => s.id === id ? { ...s, ...data } : s)
            );
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['userSettings', user?.email], ctx.previous),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userSettings'] }),
    });

    const updateProfile = useMutation({
        mutationFn: (data) => base44.auth.updateMe(data),
        onMutate: async (newData) => {
            await queryClient.cancelQueries({ queryKey: ['currentUser'] });
            const previous = queryClient.getQueryData(['currentUser']);
            queryClient.setQueryData(['currentUser'], old => ({ ...old, ...newData }));
            return { previous };
        },
        onError: (_, __, ctx) => queryClient.setQueryData(['currentUser'], ctx.previous),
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

    // Set initial currency and newsletter from settings
    useEffect(() => {
        if (settings.length > 0) {
            setSelectedCurrency(settings[0].base_currency || "SGD");
            setNewsletterEnabled(settings[0].newsletter_enabled ?? false);
            setNewsletterFrequency(settings[0].newsletter_frequency || 'monthly');
        }
    }, [settings]);

    const handleSaveProfile = async () => {
        await updateProfile.mutateAsync({
            display_name: displayName,
            date_of_birth: dateOfBirth
        });
    };

    const profileHasChanges = displayName !== (user?.display_name || "") || dateOfBirth !== (user?.date_of_birth || "");

    const handleSaveNewsletter = async () => {
        const data = {
            newsletter_enabled: newsletterEnabled,
            newsletter_frequency: newsletterFrequency
        };
        if (settings.length > 0) {
            await updateSettings.mutateAsync({ id: settings[0].id, data });
        } else {
            await createSettings.mutateAsync({ ...data, base_currency: selectedCurrency, user_email: user?.email });
        }
        setNewsletterSaved(true);
        setTimeout(() => setNewsletterSaved(false), 2000);
    };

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
                        <h1 className="text-3xl font-bold text-slate-900">{t('settings_title')}</h1>
                    </div>
                    <p className="text-slate-500">{t('settings_subtitle')}</p>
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
                                <h2 className="text-lg font-semibold text-slate-900">{t('settings_profile')}</h2>
                                <p className="text-sm text-slate-500">{t('settings_profile_sub')}</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="display_name" className="text-sm font-medium text-slate-700">{t('settings_name')}</Label>
                                <Input
                                    id="display_name"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    placeholder={t('settings_name_placeholder')}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="date_of_birth" className="text-sm font-medium text-slate-700">{t('settings_dob')}</Label>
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
                                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{t('settings_saving')}</>
                                    ) : profileSaved ? (
                                        <><Check className="h-4 w-4 mr-2" />{t('settings_saved')}</>
                                    ) : (
                                        <><Check className="h-4 w-4 mr-2" />{t('settings_save_profile')}</>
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
                                <h2 className="text-lg font-semibold text-slate-900">{t('settings_currency')}</h2>
                                <p className="text-sm text-slate-500">{t('settings_currency_sub')}</p>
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
                                <p className="text-sm text-blue-800">{t('settings_unsaved')}</p>
                                <Button
                                    onClick={handleSaveCurrency}
                                    disabled={isSaving}
                                    className="bg-emerald-500 hover:bg-emerald-600"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            {t('settings_saving')}
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4 mr-2" />
                                            {t('settings_save')}
                                        </>
                                    )}
                                </Button>
                            </motion.div>
                        )}

                        {!hasChanges && settings.length > 0 && (
                            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                                <div className="flex items-center gap-2 text-emerald-800">
                                    <Check className="h-4 w-4" />
                                    <p className="text-sm font-medium">{t('settings_currency_set')} {selectedCurrency}</p>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 p-4 bg-slate-50 rounded-xl">
                            <h3 className="font-medium text-slate-900 mb-2">{t('settings_how_works')}</h3>
                            <ul className="text-sm text-slate-600 space-y-1">
                                <li>• {t('settings_how1')}</li>
                                <li>• {t('settings_how2')}</li>
                                <li>• {t('settings_how3')}</li>
                                <li>• {t('settings_how4')}</li>
                            </ul>
                        </div>
                    </motion.div>
                )}

                {/* Language Section */}
                {!isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="bg-white rounded-2xl p-6 border border-slate-100 mt-6"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <Languages className="h-5 w-5 text-slate-600" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">{t('settings_language')}</h2>
                                <p className="text-sm text-slate-500">{t('settings_language_sub')}</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {[
                                { code: 'EN', flag: '🇬🇧', labelKey: 'settings_lang_en' },
                                { code: 'BM', flag: '🇲🇾', labelKey: 'settings_lang_bm' },
                                { code: 'ZH', flag: '🇨🇳', labelKey: 'settings_lang_zh' },
                            ].map(({ code, flag, labelKey }) => (
                                <button
                                    key={code}
                                    onClick={() => setLanguage(code)}
                                    className={`px-6 py-3 rounded-xl border-2 font-semibold transition-all ${
                                        language === code
                                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                                    }`}
                                >
                                    {flag} {t(labelKey)}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Newsletter Section */}
                {!isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 border border-slate-100 mt-6"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <Bell className="h-5 w-5 text-slate-600" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">{t('settings_newsletter')}</h2>
                                 <p className="text-sm text-slate-500">{t('settings_newsletter_sub')}</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl">
                                <div className="min-w-0">
                                    <p className="font-medium text-slate-900">{t('settings_newsletter_enable')}</p>
                                    <p className="text-sm text-slate-500">{t('settings_newsletter_enable_sub')}</p>
                                </div>
                                <button
                                    onClick={() => setNewsletterEnabled(!newsletterEnabled)}
                                    className={`relative inline-flex flex-shrink-0 h-6 w-11 items-center rounded-full transition-colors ${
                                        newsletterEnabled ? 'bg-emerald-500' : 'bg-slate-200'
                                    }`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                        newsletterEnabled ? 'translate-x-6' : 'translate-x-1'
                                    }`} />
                                </button>
                            </div>
                            {newsletterEnabled && (
                                <div>
                                    <p className="text-sm font-medium text-slate-700 mb-2">{t('settings_newsletter_freq')}</p>
                                    <div className="flex gap-3">
                                        {['biweekly', 'monthly'].map(freq => (
                                            <button
                                                key={freq}
                                                onClick={() => setNewsletterFrequency(freq)}
                                                className={`px-5 py-2.5 rounded-xl border-2 font-medium transition-all capitalize ${
                                                    newsletterFrequency === freq
                                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                                                }`}
                                            >
                                                {freq === 'biweekly' ? t('settings_newsletter_biweekly') : t('settings_newsletter_monthly')}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <Button
                                onClick={handleSaveNewsletter}
                                disabled={isSaving}
                                className="bg-emerald-500 hover:bg-emerald-600"
                            >
                                {newsletterSaved ? (
                                    <><Check className="h-4 w-4 mr-2" />{t('settings_saved')}</>
                                ) : isSaving ? (
                                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{t('settings_saving')}</>
                                ) : (
                                    <><Check className="h-4 w-4 mr-2" />{t('settings_newsletter_save')}</>
                                )}
                            </Button>
                        </div>
                    </motion.div>
                )}

                {/* Google Drive Section — Admin Only */}
                {!isLoading && isAdmin && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="bg-white rounded-2xl p-6 border border-slate-100 mt-6"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <h2 className="text-lg font-semibold text-slate-900">Cloud Storage</h2>
                            <p className="text-sm text-slate-500 ml-auto">Manage integrations</p>
                        </div>
                        <GoogleDriveConnector />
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
                                <h2 className="text-lg font-semibold text-slate-900">{t('settings_feedback')}</h2>
                                <p className="text-sm text-slate-500">{t('settings_feedback_sub')}</p>
                            </div>
                        </div>
                        <Button
                            onClick={() => setFeedbackOpen(true)}
                            className="bg-emerald-500 hover:bg-emerald-600"
                        >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            {t('settings_submit_feedback')}
                        </Button>
                    </motion.div>
                )}

                {/* Sign Out — mobile only */}
                {!isLoading && user && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="md:hidden bg-white rounded-2xl p-6 border border-slate-100 mt-6"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <LogOut className="h-5 w-5 text-slate-600" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">Sign Out</h2>
                                <p className="text-sm text-slate-500">Sign out of your account</p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => base44.auth.logout("/")}
                            className="border-slate-300 text-slate-700 hover:bg-slate-50"
                        >
                            <LogOut className="h-4 w-4 mr-2" />
                            Sign Out
                        </Button>
                    </motion.div>
                )}

                {/* Account Deletion */}
                {!isLoading && !!user && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 border border-red-100 mt-6"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <Trash2 className="h-5 w-5 text-red-500" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">{t('settings_delete')}</h2>
                                <p className="text-sm text-slate-500">{t('settings_delete_sub')}</p>
                            </div>
                        </div>

                        <AlertDialog onOpenChange={(open) => { if (!open) setDeleteStep(1); }}>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    {t('settings_delete_btn')}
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