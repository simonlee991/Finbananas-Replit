import React, { createContext, useContext, useState, useEffect } from "react";
import { translations } from "./translations";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
    const [language, setLanguageState] = useState(() => {
        return localStorage.getItem("finbananas_language") || "EN";
    });

    const setLanguage = (lang) => {
        setLanguageState(lang);
        localStorage.setItem("finbananas_language", lang);
    };

    const t = (key) => translations[language]?.[key] ?? translations["EN"][key] ?? key;

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    return useContext(LanguageContext);
}