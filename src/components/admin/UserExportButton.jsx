import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Download, Loader2, Users } from "lucide-react";

export default function UserExportButton() {
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);
        const response = await base44.functions.invoke('exportUserReport', {});
        const csv = response.data;
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `user-report-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
        setIsExporting(false);
    };

    return (
        <div>
            <div className="flex items-center gap-3 mb-4">
                <Users className="h-5 w-5 text-slate-600" />
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">User Report Export</h2>
                    <p className="text-sm text-slate-500">
                        Download a CSV of all users with their financial summary
                    </p>
                </div>
            </div>
            <p className="text-sm text-slate-500 mb-4">
                Includes: email, display name, date of birth, net worth, total income, total expenses, savings rate &amp; amount saved.
            </p>
            <p className="md:hidden text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-2">
                📥 Download is only available on desktop browser.
            </p>
            <Button
                onClick={handleExport}
                disabled={isExporting}
                className="hidden md:inline-flex bg-slate-900 hover:bg-slate-800 gap-2"
            >
                {isExporting ? (
                    <><Loader2 className="h-4 w-4 animate-spin" />Exporting...</>
                ) : (
                    <><Download className="h-4 w-4" />Export User Report (CSV)</>
                )}
            </Button>
        </div>
    );
}