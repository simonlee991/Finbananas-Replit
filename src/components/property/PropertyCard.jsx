import React from "react";
import { motion } from "framer-motion";
import { MapPin, Pencil, Trash2, TrendingUp, TrendingDown, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";

const PLACEHOLDER = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&q=70";

export default function PropertyCard({ property, index = 0, onEdit, onDelete }) {
    const capitalGain = (property.market_price || 0) - (property.net_price || 0);
    const roi = property.net_price && property.rental
        ? (((property.rental || 0) * 12) / (property.net_price || 1)) * 100
        : null;
    const cur = property.currency || "MYR";
    const fmt = (n) => n != null ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—";

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg transition-all group"
        >
            {/* Photo */}
            <div className="relative h-40 overflow-hidden">
                <img
                    src={property.photo_url || PLACEHOLDER}
                    alt={property.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="font-bold text-white text-base leading-tight">{property.name}</h3>
                    {property.location_address && (
                        <p className="text-white/80 text-xs flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3" />{property.location_address}
                        </p>
                    )}
                </div>
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(property)} className="p-1.5 bg-white/90 rounded-lg hover:bg-white text-slate-700 transition-colors">
                        <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => onDelete(property.id)} className="p-1.5 bg-white/90 rounded-lg hover:bg-rose-50 text-rose-600 transition-colors">
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            {/* Details */}
            <div className="p-4 space-y-3">
                {/* Tags */}
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 capitalize">
                        {property.property_type || "—"}
                    </span>
                    {property.layout_sqft && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {property.layout_sqft.toLocaleString()} sqft
                        </span>
                    )}
                    {property.insurance_type && property.insurance_type !== "none" && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            {property.insurance_type}
                        </span>
                    )}
                </div>

                {/* Price grid */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-50 rounded-xl p-2.5">
                        <p className="text-xs text-slate-400 mb-0.5">Net Price</p>
                        <p className="text-sm font-bold text-slate-800">{fmt(property.net_price)} <span className="text-xs font-normal text-slate-400">{cur}</span></p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-2.5">
                        <p className="text-xs text-slate-400 mb-0.5">Market Price</p>
                        <p className="text-sm font-bold text-slate-800">{fmt(property.market_price)} <span className="text-xs font-normal text-slate-400">{cur}</span></p>
                    </div>
                    <div className={`rounded-xl p-2.5 ${capitalGain >= 0 ? "bg-emerald-50" : "bg-rose-50"}`}>
                        <p className="text-xs text-slate-400 mb-0.5">Capital Gain</p>
                        <p className={`text-sm font-bold flex items-center gap-1 ${capitalGain >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                            {capitalGain >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                            {capitalGain >= 0 ? "+" : ""}{fmt(capitalGain)}
                        </p>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-2.5">
                        <p className="text-xs text-slate-400 mb-0.5 flex items-center gap-1"><Percent className="h-3 w-3" />ROI (annual)</p>
                        <p className="text-sm font-bold text-purple-700">{roi != null ? `${roi.toFixed(2)}%` : "—"}</p>
                    </div>
                </div>

                {/* Financing summary */}
                {(property.bank || property.loan_amount || property.instalment) && (
                    <div className="border-t border-slate-100 pt-3 space-y-1">
                        {property.bank && <p className="text-xs text-slate-500"><span className="font-medium">Bank:</span> {property.bank}</p>}
                        {property.loan_amount && <p className="text-xs text-slate-500"><span className="font-medium">Loan:</span> {fmt(property.loan_amount)} {cur}</p>}
                        {property.instalment && <p className="text-xs text-slate-500"><span className="font-medium">Instalment:</span> {fmt(property.instalment)} {cur}/mo</p>}
                        {property.rental && <p className="text-xs text-emerald-600 font-medium">Rental: {fmt(property.rental)} {cur}/mo</p>}
                    </div>
                )}
            </div>
        </motion.div>
    );
}