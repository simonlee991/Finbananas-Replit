import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import { MobileSelect } from "@/components/ui/MobileSelect";
import { SUPPORTED_CURRENCIES } from "@/components/utils/CurrencyConverter";
import { useBaseCurrency } from "@/components/utils/useBaseCurrency";
import { useLanguage } from "@/lib/LanguageContext";

export default function TransactionForm({ onSubmit, onCancel, initialData, transactionType }) {
    const { baseCurrency } = useBaseCurrency();
    const { t } = useLanguage();

    const incomeCategories = [
        { value: "salary", label: t('tform_cat_salary') },
        { value: "freelance", label: t('tform_cat_freelance') },
        { value: "investments", label: t('tform_cat_investments') },
        { value: "rental", label: t('tform_cat_rental') },
        { value: "other_income", label: t('tform_cat_other') }
    ];

    const expenseCategories = [
        { value: "housing", label: t('tform_cat_housing') },
        { value: "utilities", label: t('tform_cat_utilities') },
        { value: "groceries", label: t('tform_cat_groceries') },
        { value: "transportation", label: t('tform_cat_transportation') },
        { value: "healthcare", label: t('tform_cat_healthcare') },
        { value: "entertainment", label: t('tform_cat_entertainment') },
        { value: "dining", label: t('tform_cat_dining') },
        { value: "shopping", label: t('tform_cat_shopping') },
        { value: "insurance", label: t('tform_cat_insurance') },
        { value: "debt_payment", label: t('tform_cat_debt') },
        { value: "savings", label: t('tform_cat_savings') },
        { value: "other_expense", label: t('tform_cat_other') }
    ];
    
    const [formData, setFormData] = useState(initialData || {
        type: transactionType || "expense",
        category: "",
        amount: "",
        currency: baseCurrency || "SGD",
        description: "",
        recurring_frequency: "monthly"
    });

    const categories = formData.type === "income" ? incomeCategories : expenseCategories;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            ...formData,
            amount: parseFloat(formData.amount),
            is_recurring: true,
            date: formData.date || new Date().toISOString().split('T')[0]
        });
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-900">
                    {initialData ? t('tform_edit') : t('tform_add')}
                </h3>
                <Button variant="ghost" size="icon" onClick={onCancel}>
                    <X className="h-5 w-5" />
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className={`py-3 rounded-xl font-medium text-center text-white ${formData.type === "income" ? "bg-emerald-500" : "bg-rose-500"}`}>
                    {formData.type === "income" ? t('tform_income') : t('tform_expense')}
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2 col-span-2">
                        <Label>{t('tform_amount')}</Label>
                        <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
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
                    <Label>{t('tform_category')}</Label>
                    <MobileSelect
                        value={formData.category}
                        onValueChange={(value) => setFormData({ ...formData, category: value })}
                        placeholder={t('tform_select_category')}
                        label={t('tform_category')}
                        options={categories}
                    />
                </div>

                <div className="space-y-2">
                    <Label>{t('tform_description')}</Label>
                    <Input
                        placeholder={t('tform_description_placeholder')}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                </div>

                <div className="flex gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                        {t('tform_cancel')}
                    </Button>
                    <Button 
                        type="submit" 
                        className={`flex-1 ${
                            formData.type === "income" 
                                ? "bg-emerald-500 hover:bg-emerald-600" 
                                : "bg-rose-500 hover:bg-rose-600"
                        }`}
                    >
                        {initialData ? t('tform_update') : t('tform_add_btn')} {t('tform_transaction')}
                    </Button>
                </div>
            </form>
        </div>
    );
}