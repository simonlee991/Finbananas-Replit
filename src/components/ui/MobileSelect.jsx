import React, { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Check } from "lucide-react";

const isMobile = () => window.innerWidth < 768;

export function MobileSelect({ value, onValueChange, placeholder, options, label }) {
    const [open, setOpen] = useState(false);
    const [mobile] = useState(isMobile);

    const selectedLabel = options.find(o => o.value === value)?.label;

    if (!mobile) {
        return (
            <Select value={value} onValueChange={onValueChange}>
                <SelectTrigger>
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        );
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm text-left"
            >
                <span className={value ? "text-foreground" : "text-muted-foreground"}>
                    {selectedLabel || placeholder || "Select..."}
                </span>
                <svg className="h-4 w-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4M8 15l4 4 4-4" />
                </svg>
            </button>

            <Drawer open={open} onOpenChange={setOpen}>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>{label || placeholder || "Select an option"}</DrawerTitle>
                    </DrawerHeader>
                    <div className="px-4 pb-8 space-y-1 max-h-[60vh] overflow-y-auto">
                        {options.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                    onValueChange(opt.value);
                                    setOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                                    value === opt.value
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "hover:bg-slate-50 text-slate-700"
                                }`}
                            >
                                {opt.label}
                                {value === opt.value && <Check className="h-4 w-4 text-emerald-600" />}
                            </button>
                        ))}
                    </div>
                </DrawerContent>
            </Drawer>
        </>
    );
}