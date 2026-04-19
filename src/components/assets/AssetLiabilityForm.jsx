import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { MobileSelect } from "@/components/ui/MobileSelect";
import { SUPPORTED_CURRENCIES } from "@/components/utils/CurrencyConverter";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { useLanguage } from "@/lib/LanguageContext";

export default function AssetLiabilityForm({ mode = "asset", onSubmit, onCancel, initialData }) {
    const isAsset = mode === "asset";
    const { baseCurrency } = useBaseCurrency();
    const { t } = useLanguage();

    const assetTypes = [
        { value: "cash", label: t('aform_type_cash') },
        { value: "savings", label: t('aform_type_savings') },
        { value: "investments", label: t('aform_type_investments') },
        { value: "retirement", label: t('aform_type_retirement') },
        { value: "real_estate", label: t('aform_type_real_estate') },
        { value: "vehicle", label: t('aform_type_vehicle') },
        { value: "crypto", label: t('aform_type_crypto') },
        { value: "other", label: t('aform_type_other') }
    ];

    const liabilityTypes = [
        { value: "mortgage", label: t('aform_liab_mortgage') },
        { value: "car_loan", label: t('aform_liab_car_loan') },
        { value: "student_loan", label: t('aform_liab_student_loan') },
        { value: "credit_card", label: t('aform_liab_credit_card') },
        { value: "personal_loan", label: t('aform_liab_personal_loan') },
        { value: "other", label: t('aform_type_other') }
    ];

    const types = isAsset ? assetTypes : liabilityTypes;

    const [formData, setFormData] = useState(initialData || {
        name: "",
        type: "",
        [isAsset ? "value" : "balance"]: "",
        currency: baseCurrency || "SGD",
        [isAsset ? "expected_growth_rate" : "interest_rate"]: "",
        ...(isAsset ? {} : { minimum_payment: "" }),
        notes: ""
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const processedData = {
            ...formData,
            [isAsset ? "value" : "balance"]: parseFloat(formData[isAsset ? "value" : "balance"]),
            [isAsset ? "expected_growth_rate" : "interest_rate"]: formData[isAsset ? "expected_growth_rate" : "interest_rate"] 
                ? parseFloat(formData[isAsset ? "expected_growth_rate" : "interest_rate"]) 
                : undefined,
            ...(isAsset ? {} : { 
                minimum_payment: formData.minimum_payment ? parseFloat(formData.minimum_payment) : undefined 
            })
        };
        onSubmit(processedData);
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-900">
                    {initialData ? t('aform_edit') : t('aform_add')} {isAsset ? t('networth_assets').replace(/s$/, '') : t('aform_liability')}
                </h3>
                <Button variant="ghost" size="icon" onClick={onCancel}>
                    <X className="h-5 w-5" />
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className={`py-3 rounded-xl font-medium text-center text-white ${isAsset ? "bg-emerald-500" : "bg-rose-500"}`}>
                    {isAsset ? t('aform_asset') : t('aform_liability')}
                </div>

                <div className="space-y-2">
                    <Label>{t('aform_name')}</Label>
                    <Input
                        placeholder={isAsset ? t('aform_name_placeholder_asset') : t('aform_name_placeholder_liability')}
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <Label>{t('aform_type')}</Label>
                    <MobileSelect
                        value={formData.type}
                        onValueChange={(value) => setFormData({ ...formData, type: value })}
                        placeholder={t('aform_select_type')}
                        label={t('aform_type')}
                        options={types}
                    />
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2 col-span-2">
                            <Label>{isAsset ? t('aform_current_value') : t('aform_balance_owed')}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData[isAsset ? "value" : "balance"]}
                                onChange={(e) => setFormData({ 
                                    ...formData, 
                                    [isAsset ? "value" : "balance"]: e.target.value 
                                })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t('tform_currency')}</Label>
                            <MobileSelect
                                value={formData.currency}
                                onValueChange={(value) => setFormData({ ...formData, currency: value })}
                                label={t('tform_currency')}
                                options={SUPPORTED_CURRENCIES.map(c => ({ value: c.code, label: c.code }))}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>{isAsset ? t('aform_growth_rate') : t('aform_interest_rate')}</Label>
                        <div className="relative">
                            <Input
                                type="number"
                                step="0.1"
                                placeholder="0.0"
                                value={formData[isAsset ? "expected_growth_rate" : "interest_rate"]}
                                onChange={(e) => setFormData({ 
                                    ...formData, 
                                    [isAsset ? "expected_growth_rate" : "interest_rate"]: e.target.value 
                                })}
                                className="pr-8"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">%</span>
                        </div>
                    </div>
                </div>

                {!isAsset && (
                    <div className="space-y-2">
                        <Label>{t('aform_min_payment')}</Label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.minimum_payment}
                                onChange={(e) => setFormData({ ...formData, minimum_payment: e.target.value })}
                                className="pl-8"
                            />
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    <Label>{t('aform_notes')}</Label>
                    <Textarea
                        placeholder={t('aform_notes_placeholder')}
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows={3}
                    />
                </div>

                <div className="flex gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                        {t('tform_cancel')}
                    </Button>
                    <Button 
                        type="submit" 
                        className={`flex-1 ${
                            isAsset 
                                ? "bg-emerald-500 hover:bg-emerald-600" 
                                : "bg-rose-500 hover:bg-rose-600"
                        }`}
                    >
                        {initialData ? t('tform_update') : t('tform_add_btn')} {isAsset ? t('aform_asset') : t('aform_liability')}
                    </Button>
                </div>
            </form>
        </div>
    );
}