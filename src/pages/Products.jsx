import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { CreditCard, Shield, Home, TrendingUp, Banknote, ExternalLink, Star, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { key: "personal_loan", label: "Personal Loan", icon: Banknote },
  { key: "credit_card", label: "Credit Card", icon: CreditCard },
  { key: "insurance", label: "Insurance", icon: Shield },
  { key: "home_loan", label: "Home Loan", icon: Home },
  { key: "trading_platform", label: "Trading Platform", icon: TrendingUp },
];

const CATEGORY_COLORS = {
  personal_loan: "bg-blue-50 text-blue-700 border-blue-200",
  credit_card: "bg-purple-50 text-purple-700 border-purple-200",
  insurance: "bg-green-50 text-green-700 border-green-200",
  home_loan: "bg-amber-50 text-amber-700 border-amber-200",
  trading_platform: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function Products() {
  const [activeCategory, setActiveCategory] = useState("personal_loan");

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["financialProducts"],
    queryFn: () => base44.entities.FinancialProduct.filter({ is_active: true }),
  });

  const filtered = products.filter(p => p.category === activeCategory);

  const featured = filtered.filter(p => p.is_featured);
  const regular = filtered.filter(p => !p.is_featured);
  const display = [...featured, ...regular];

  return (
    <div className="min-h-screen bg-slate-50 p-4 lg:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Financial Products</h1>
          <p className="text-slate-500">Compare and explore financial products tailored for you</p>
        </motion.div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm whitespace-nowrap transition-all border ${
                  isActive
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse h-48" />
            ))}
          </div>
        ) : display.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Star className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">No products available yet</p>
            <p className="text-sm">Check back soon for curated financial products.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {display.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`bg-white rounded-2xl border p-5 flex flex-col gap-3 ${
                  product.is_featured ? "border-amber-300 shadow-md shadow-amber-50" : "border-slate-100"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {product.logo_url ? (
                      <img
                        src={product.logo_url}
                        alt={product.provider}
                        className="h-10 w-10 rounded-lg object-contain border border-slate-100"
                        onError={e => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className="h-10 w-10 rounded-lg bg-slate-100 items-center justify-center text-slate-500 font-bold text-sm flex-shrink-0"
                      style={{ display: product.logo_url ? 'none' : 'flex' }}
                    >
                      {product.provider?.[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm leading-tight">{product.name}</p>
                      <p className="text-xs text-slate-400">{product.provider}</p>
                    </div>
                  </div>
                  {product.is_featured && <Star className="h-4 w-4 text-amber-400 fill-amber-400 flex-shrink-0" />}
                </div>

                <span className={`self-start text-xs font-medium px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[product.category]}`}>
                  {CATEGORIES.find(c => c.key === product.category)?.label}
                </span>

                {product.interest_rate && (
                  <p className="text-sm font-semibold text-emerald-600">{product.interest_rate}</p>
                )}

                {product.description && (
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{product.description}</p>
                )}

                {product.key_features && (
                  <ul className="text-xs text-slate-600 space-y-1">
                    {product.key_features.split("\n").filter(Boolean).slice(0, 3).map((f, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-500 mt-0.5">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-auto flex flex-col gap-2">
                  {product.apply_url && (
                    <a href={product.apply_url} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" className="w-full gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs">
                        Learn More <ExternalLink className="h-3 w-3" />
                      </Button>
                    </a>
                  )}
                  {product.whatsapp_number && (
                    <a
                      href={`https://wa.me/${product.whatsapp_number.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="sm" variant="outline" className="w-full gap-1.5 border-green-500 text-green-600 hover:bg-green-50 text-xs">
                        <MessageCircle className="h-3 w-3" /> WhatsApp Us
                      </Button>
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}