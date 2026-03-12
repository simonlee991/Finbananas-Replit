import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useState, useEffect } from "react";

const COUNTRY_CURRENCY_MAP = {
    SG: "SGD", US: "USD", GB: "GBP", EU: "EUR", JP: "JPY",
    AU: "AUD", CA: "CAD", CH: "CHF", CN: "CNY", HK: "HKD",
    MY: "MYR", TH: "THB", ID: "IDR", PH: "PHP", VN: "VND",
    KR: "KRW", IN: "INR"
};

async function detectCurrencyFromGeolocation() {
    try {
        const response = await fetch("https://ipapi.co/json/");
        const data = await response.json();
        const countryCode = data.country_code;
        return COUNTRY_CURRENCY_MAP[countryCode] || "USD";
    } catch {
        return "USD";
    }
}

export function useBaseCurrency() {
    const [geoCurrency, setGeoCurrency] = useState(null);

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    const { data: settings = [], isLoading: settingsLoading } = useQuery({
        queryKey: ['userSettings', user?.email],
        queryFn: async () => {
            if (!user?.email) return [];
            return base44.entities.UserSettings.filter({ created_by: user.email });
        },
        enabled: !!user?.email
    });

    useEffect(() => {
        if (!user) {
            detectCurrencyFromGeolocation().then(setGeoCurrency);
        }
    }, [user]);

    const baseCurrency = user
        ? (settings.length > 0 ? settings[0].base_currency : "SGD")
        : (geoCurrency || "USD");
    
    return { baseCurrency, isLoading: settingsLoading || (!user && !geoCurrency) };
}