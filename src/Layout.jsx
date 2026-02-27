import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
    LayoutDashboard, 
    ArrowLeftRight, 
    Scale, 
    Sparkles,
    TrendingUp,
    Settings as SettingsIcon,
    LogOut
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

const navigation = [
    { name: "Dashboard", page: "Dashboard", icon: LayoutDashboard },
    { name: "Transactions", page: "Transactions", icon: ArrowLeftRight },
    { name: "Net Worth", page: "NetWorth", icon: Scale },
    { name: "Investments", page: "Investments", icon: TrendingUp },
    { name: "Advisor", page: "Advisor", icon: Sparkles },
    { name: "Settings", page: "Settings", icon: SettingsIcon }
];

const bottomTabs = [
    { name: "Dashboard", page: "Dashboard", icon: LayoutDashboard },
    { name: "Transactions", page: "Transactions", icon: ArrowLeftRight },
    { name: "Net Worth", page: "NetWorth", icon: Scale },
    { name: "Investments", page: "Investments", icon: TrendingUp },
    { name: "Advisor", page: "Advisor", icon: Sparkles },
];

export default function Layout({ children, currentPageName }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
                <div className="flex flex-col flex-grow bg-white border-r border-slate-200 pt-6 pb-4">
                    <div className="flex items-center flex-shrink-0 px-6 mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                                <Scale className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-xl font-bold text-slate-900">FinBananas</span>
                        </div>
                    </div>
                    
                    <nav className="flex-1 px-4 space-y-1">
                        {navigation.map((item) => {
                            const isActive = currentPageName === item.page;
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
                                    <item.icon className={`h-5 w-5 ${
                                        isActive ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"
                                    }`} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="px-4 mt-auto">
                        <Button
                            variant="ghost"
                            onClick={() => base44.auth.logout()}
                            className="w-full justify-start text-slate-500 hover:text-slate-900"
                        >
                            <LogOut className="h-4 w-4 mr-3" />
                            Sign Out
                        </Button>
                    </div>
                </div>
            </aside>

            {/* Mobile Header */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                            <Scale className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-lg font-bold text-slate-900">FinBananas</span>
                    </div>
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                        {mobileMenuOpen ? (
                            <X className="h-6 w-6 text-slate-600" />
                        ) : (
                            <Menu className="h-6 w-6 text-slate-600" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="lg:hidden fixed inset-0 z-30 bg-black/20 backdrop-blur-sm"
                            onClick={() => setMobileMenuOpen(false)}
                        />
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="lg:hidden fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-xl"
                        >
                            <div className="flex flex-col h-full pt-16 pb-4">
                                <nav className="flex-1 px-4 space-y-1 mt-4">
                                    {navigation.map((item) => {
                                        const isActive = currentPageName === item.page;
                                        return (
                                            <Link
                                                key={item.name}
                                                to={createPageUrl(item.page)}
                                                onClick={() => setMobileMenuOpen(false)}
                                                className={`group flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                                                    isActive
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                                }`}
                                            >
                                                <item.icon className={`h-5 w-5 ${
                                                    isActive ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"
                                                }`} />
                                                {item.name}
                                            </Link>
                                        );
                                    })}
                                </nav>
                                
                                <div className="px-4">
                                    <Button
                                        variant="ghost"
                                        onClick={() => base44.auth.logout()}
                                        className="w-full justify-start text-slate-500 hover:text-slate-900"
                                    >
                                        <LogOut className="h-4 w-4 mr-3" />
                                        Sign Out
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <main className="lg:pl-64 pt-14 lg:pt-0">
                {children}
            </main>
        </div>
    );
}