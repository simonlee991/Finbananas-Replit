import React, { useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";
import { 
    LayoutDashboard, 
    ArrowLeftRight, 
    Scale, 
    Sparkles,
    TrendingUp,
    Calculator,
    Settings as SettingsIcon,
    ShieldCheck,
    LogOut,
    ChevronLeft
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

const navigation = [
    { name: "Dashboard", page: "Dashboard", icon: LayoutDashboard, requiresAuth: true },
    { name: "Transactions", page: "Transactions", icon: ArrowLeftRight, requiresAuth: true },
    { name: "Net Worth", page: "NetWorth", icon: Scale, requiresAuth: true },
    { name: "Investments", page: "Investments", icon: TrendingUp, requiresAuth: true },
    { name: "Calculator", page: "Calculator", icon: Calculator, maintenanceMessage: true },
    { name: "Advisor", page: "Advisor", icon: Sparkles, requiresAuth: true },
    { name: "Settings", page: "Settings", icon: SettingsIcon, requiresAuth: true },
    { name: "Admin", page: "AdminConfig", icon: ShieldCheck, adminOnly: true }
];

const bottomTabs = [
    { name: "Dashboard", page: "Dashboard", icon: LayoutDashboard, requiresAuth: true },
    { name: "Transactions", page: "Transactions", icon: ArrowLeftRight, requiresAuth: true },
    { name: "Net Worth", page: "NetWorth", icon: Scale, requiresAuth: true },
    { name: "Investments", page: "Investments", icon: TrendingUp, requiresAuth: true },
    { name: "Calculator", page: "Calculator", icon: Calculator, maintenanceMessage: true },
    { name: "Advisor", page: "Advisor", icon: Sparkles, requiresAuth: true },
    { name: "Settings", page: "Settings", icon: SettingsIcon, requiresAuth: true },
    { name: "Admin", page: "AdminConfig", icon: ShieldCheck, adminOnly: true }
];

const pageOrder = ["Dashboard", "Transactions", "NetWorth", "Investments", "Calculator", "Advisor", "Settings"];

// Store scroll positions per page
const scrollPositions = {};

const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768;

export default function Layout({ children, currentPageName }) {
    const location = useLocation();
    const navigate = useNavigate();
    const scrollContainerRef = useRef(null);
    const prevPageRef = useRef(currentPageName);
    const directionRef = useRef(1); // 1 = forward (right-to-left), -1 = back (left-to-right)
    const prevUserRef = useRef(null);

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
        retry: false
    });

    const { data: accessRecords = [] } = useQuery({
        queryKey: ['pageAccess'],
        queryFn: () => base44.entities.PageAccess.list()
    });

    const isAdmin = user?.role === 'admin';

    // Redirect to Dashboard when user logs in
    useEffect(() => {
        const wasLoggedOut = !prevUserRef.current;
        const isNowLoggedIn = !!user;
        
        if (wasLoggedOut && isNowLoggedIn && currentPageName === "Calculator") {
            navigate(createPageUrl("Dashboard"));
        }
        
        prevUserRef.current = user;
    }, [user, currentPageName, navigate]);

    // Determine slide direction based on page order
    useEffect(() => {
        const prev = prevPageRef.current;
        const prevIndex = pageOrder.indexOf(prev);
        const currIndex = pageOrder.indexOf(currentPageName);
        if (prevIndex !== -1 && currIndex !== -1) {
            directionRef.current = currIndex >= prevIndex ? 1 : -1;
        } else {
            // Sub-view / unknown page — always slide in from right
            directionRef.current = 1;
        }
        prevPageRef.current = currentPageName;
    }, [currentPageName]);

    // Save scroll position when leaving a page, restore when returning
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        // Restore scroll for current page
        const savedScroll = scrollPositions[currentPageName] ?? 0;
        container.scrollTop = savedScroll;

        // Save scroll on scroll events
        const handleScroll = () => {
            scrollPositions[currentPageName] = container.scrollTop;
        };
        container.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            container.removeEventListener('scroll', handleScroll);
        };
    }, [currentPageName]);

    const isPageAllowed = (pageName, requiresAuth) => {
        // Check page access control first
        const record = accessRecords.find(r => r.page_name === pageName);
        const isPublicPage = record?.is_public ?? false;
        
        // Unregistered users: can only access public pages that don't require auth
        if (!user) {
            return isPublicPage && !requiresAuth;
        }
        // Registered users: admin can access all, others use page access control
        if (isAdmin) return true;
        return isPublicPage;
    };

    // Redirect if current page is not allowed
    useEffect(() => {
        if (isAdmin) return;
        if (!user && accessRecords.length === 0) return;
        
        const currentNav = navigation.find(n => n.page === currentPageName);
        const requiresAuth = currentNav?.requiresAuth ?? false;
        
        if (!isPageAllowed(currentPageName, requiresAuth)) {
            // Unregistered users: redirect to Calculator
            if (!user) {
                navigate(createPageUrl("Calculator"));
            } else {
                // Registered users: redirect to Dashboard first, or find first allowed page
                if (isPageAllowed("Dashboard", true)) {
                    navigate(createPageUrl("Dashboard"));
                } else {
                    const firstAllowed = navigation.find(n => isPageAllowed(n.page, n.requiresAuth));
                    if (firstAllowed) navigate(createPageUrl(firstAllowed.page));
                }
            }
        }
    }, [user, accessRecords, currentPageName, isAdmin]);

    const visibleNavItems = navigation;
    const visibleBottomTabs = bottomTabs;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            {/* Desktop Sidebar */}
            <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-56 md:flex-col">
                <div className="flex flex-col flex-grow bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 pt-6 pb-4">
                    <div className="flex items-center flex-shrink-0 px-6 mb-8">
                        <Link to="/" className="flex items-center gap-3">
                            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png" alt="FinBananas" className="w-10 h-10 rounded-xl" />
                            <span className="text-xl font-bold text-slate-900">FinBananas</span>
                        </Link>
                    </div>
                    
                    <nav className="flex-1 px-4 space-y-1">
                        {visibleNavItems.filter(item => !item.adminOnly || isAdmin).map((item) => {
                            const isActive = currentPageName === item.page;
                            const allowed = isPageAllowed(item.page, item.requiresAuth);
                            if (!allowed) {
                                const message = !user && item.requiresAuth 
                                    ? "Login required" 
                                    : "Under maintenance";
                                return (
                                    <div
                                        key={item.name}
                                        className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium opacity-50 cursor-not-allowed select-none"
                                    >
                                        <item.icon className="h-6 w-6 text-slate-400" />
                                        <div className="flex flex-col">
                                            <span className="text-slate-500">{item.name}</span>
                                            <span className="text-[10px] text-amber-500 font-normal leading-tight">
                                                {message}
                                            </span>
                                        </div>
                                    </div>
                                );
                            }
                            return (
                                <Link
                                    key={item.name}
                                    to={createPageUrl(item.page)}
                                    className={`group flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                                        isActive
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                    }`}
                                >
                                    <item.icon className={`h-6 w-6 ${
                                        isActive ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"
                                    }`} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="px-4 mt-auto space-y-2">
                        <div className="flex flex-col gap-1 px-2 mb-3">
                            <Link
                                to={createPageUrl("Articles")}
                                className="text-xs text-slate-500 hover:text-slate-700 transition-colors"
                            >
                                Articles
                            </Link>
                            <Link
                                to={createPageUrl("AboutUs")}
                                className="text-xs text-slate-500 hover:text-slate-700 transition-colors"
                            >
                                About Us
                            </Link>
                            <Link
                                to={createPageUrl("PrivacyPolicy")}
                                className="text-xs text-slate-500 hover:text-slate-700 transition-colors"
                            >
                                Privacy Policy
                            </Link>
                            <Link
                                to={createPageUrl("TermsOfService")}
                                className="text-xs text-slate-500 hover:text-slate-700 transition-colors"
                            >
                                Terms of Service
                            </Link>
                        </div>
                        {user ? (
                            <Button
                                variant="ghost"
                                onClick={() => base44.auth.logout()}
                                className="w-full justify-start text-slate-500 hover:text-slate-900"
                            >
                                <LogOut className="h-4 w-4 mr-3" />
                                Sign Out
                            </Button>
                        ) : (
                            <Button
                                variant="ghost"
                                onClick={() => base44.auth.redirectToLogin()}
                                className="w-full justify-start text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                            >
                                <LogOut className="h-4 w-4 mr-3" />
                                Sign In
                            </Button>
                        )}
                    </div>
                </div>
            </aside>

            {/* Mobile Top Bar */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
                <div className="flex items-center justify-between px-4 py-3">
                    {pageOrder.includes(currentPageName) || currentPageName === "Home" || currentPageName === "AdminConfig" ? (
                        // Root tab page, Home, or Admin — show logo
                        <Link to="/" className="flex items-center gap-3">
                            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png" alt="FinBananas" className="w-9 h-9 rounded-xl" />
                            <span className="text-lg font-bold text-slate-900 dark:text-white">FinBananas</span>
                        </Link>
                    ) : (
                        // Sub-view — show back button + page name
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-1 text-slate-700 dark:text-slate-200 -ml-2 px-2"
                        >
                            <ChevronLeft className="h-5 w-5" />
                            <span className="font-medium">Back</span>
                        </Button>
                    )}
                    {user ? (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => base44.auth.logout()}
                            className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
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

            {/* Mobile Bottom Tab Bar */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 bottom-tab-bar">
                <div className="flex">
                    {visibleBottomTabs.filter(item => !item.adminOnly || isAdmin).map((item) => {
                        const isActive = currentPageName === item.page;
                        const allowed = isPageAllowed(item.page, item.requiresAuth);
                        if (!allowed) {
                            const message = !user && item.requiresAuth ? "Login" : "Maint.";
                            return (
                                <div
                                    key={item.name}
                                    className="flex-1 flex flex-col items-center justify-center gap-0.5 select-none opacity-40 cursor-not-allowed"
                                    style={{ minHeight: 56 }}
                                >
                                    <item.icon className="h-6 w-6 text-slate-400" />
                                    <span className="hidden sm:block text-[10px] font-medium text-amber-500">
                                        {message}
                                    </span>
                                </div>
                            );
                        }
                        return (
                            <Link
                                key={item.name}
                                to={createPageUrl(item.page)}
                                className={`flex-1 flex flex-col items-center justify-center gap-0.5 select-none transition-colors ${
                                    isActive ? "text-emerald-600" : "text-slate-400"
                                }`}
                                style={{ minHeight: 56 }}
                            >
                                <item.icon className="h-6 w-6" />
                                <span className="hidden sm:block text-[10px] font-medium">{item.name}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Desktop Top Bar for Home/Admin pages */}
            {(currentPageName === "Home" || currentPageName === "AdminConfig") && (
                <div className="hidden md:block fixed top-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 pl-56">
                    <div className="flex items-center justify-between px-6 py-3">
                        <Link to="/" className="flex items-center gap-3">
                            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png" alt="FinBananas" className="w-9 h-9 rounded-xl" />
                            <span className="text-lg font-bold text-slate-900 dark:text-white">FinBananas</span>
                        </Link>
                        {user ? (
                            <Button
                                variant="ghost"
                                onClick={() => base44.auth.logout()}
                                className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
                            >
                                <LogOut className="h-4 w-4 mr-2" />
                                Sign Out
                            </Button>
                        ) : (
                            <Button
                                variant="ghost"
                                onClick={() => base44.auth.redirectToLogin()}
                                className="text-emerald-600 hover:text-emerald-700"
                            >
                                Sign In
                            </Button>
                        )}
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main
                ref={scrollContainerRef}
                className={`md:pl-56 md:pt-0 pb-16 md:pb-0 h-screen overflow-y-auto ${(currentPageName === "Home" || currentPageName === "AdminConfig") ? "md:pt-14" : ""}`}
                style={{ paddingTop: 'calc(env(safe-area-inset-top) + 56px)' }}
            >
                <AnimatePresence mode="wait" initial={false} custom={directionRef.current}>
                    <motion.div
                        key={currentPageName}
                        custom={directionRef.current}
                        initial={(dir) => isMobile() ? { x: `${dir * 100}%`, opacity: 1 } : { opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={(dir) => isMobile() ? { x: `${dir * -100}%`, opacity: 1 } : { opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                        style={{ willChange: 'transform' }}
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
                <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
                    © {new Date().getFullYear()} FinBananas.com. All rights reserved.
                </footer>
            </main>
        </div>
    );
}