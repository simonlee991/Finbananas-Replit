import React, { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { compressImage } from "@/lib/compressImage";
import { Plus, Pencil, Trash2, X, Check, Star, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const CATEGORIES = [
  { key: "personal_loan", label: "Personal Loan" },
  { key: "credit_card", label: "Credit Card" },
  { key: "insurance", label: "Insurance" },
  { key: "home_loan", label: "Home Loan" },
  { key: "trading_platform", label: "Trading Platform" },
];

const EMPTY_FORM = {
  name: "",
  category: "personal_loan",
  provider: "",
  description: "",
  key_features: "",
  interest_rate: "",
  logo_url: "",
  apply_url: "",
  whatsapp_number: "",
  is_featured: false,
  is_active: true,
};

function ProductForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const compressed = await compressImage(file, 400, 0.8);
    const { file_url } = await base44.integrations.Core.UploadFile({ file: compressed });
    set("logo_url", file_url);
    setUploading(false);
  };

  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">Product Name *</label>
          <Input value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. DBS Cashback Card" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">Provider *</label>
          <Input value={form.provider} onChange={e => set("provider", e.target.value)} placeholder="e.g. DBS Bank" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">Category *</label>
          <select
            value={form.category}
            onChange={e => set("category", e.target.value)}
            className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
          >
            {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">Interest Rate / Fee</label>
          <Input value={form.interest_rate} onChange={e => set("interest_rate", e.target.value)} placeholder="e.g. From 3.5% p.a." />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-slate-600 mb-1 block">Description</label>
          <Input value={form.description} onChange={e => set("description", e.target.value)} placeholder="Short product description" />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-slate-600 mb-1 block">Key Features (one per line)</label>
          <textarea
            value={form.key_features}
            onChange={e => set("key_features", e.target.value)}
            placeholder={"Up to 5% cashback\nNo annual fee\nFree travel insurance"}
            rows={3}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm resize-none"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">Logo</label>
          <div className="flex items-center gap-2">
            {form.logo_url && (
              <img src={form.logo_url} alt="logo" className="h-9 w-9 rounded object-contain border border-slate-200 flex-shrink-0" />
            )}
            <Input
              value={form.logo_url}
              onChange={e => set("logo_url", e.target.value)}
              placeholder="https://... or upload →"
              className="flex-1"
            />
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            <Button type="button" variant="outline" size="sm" className="flex-shrink-0" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">Apply / Learn More URL</label>
          <Input value={form.apply_url} onChange={e => set("apply_url", e.target.value)} placeholder="https://..." />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">WhatsApp Number</label>
          <Input value={form.whatsapp_number || ""} onChange={e => set("whatsapp_number", e.target.value)} placeholder="e.g. 60123456789" />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input type="checkbox" checked={form.is_featured} onChange={e => set("is_featured", e.target.checked)} className="rounded" />
          Featured
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input type="checkbox" checked={form.is_active} onChange={e => set("is_active", e.target.checked)} className="rounded" />
          Active (visible)
        </label>
      </div>

      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onCancel}><X className="h-4 w-4 mr-1" />Cancel</Button>
        <Button size="sm" onClick={() => onSave(form)} disabled={!form.name || !form.provider}>
          <Check className="h-4 w-4 mr-1" />Save
        </Button>
      </div>
    </div>
  );
}

export default function FinancialProductManager() {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filterCat, setFilterCat] = useState("personal_loan");

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["financialProductsAdmin"],
    queryFn: () => base44.entities.FinancialProduct.list(),
  });

  const create = useMutation({
    mutationFn: data => base44.entities.FinancialProduct.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["financialProductsAdmin"] }); queryClient.invalidateQueries({ queryKey: ["financialProducts"] }); setAdding(false); },
  });

  const update = useMutation({
    mutationFn: ({ id, data }) => base44.entities.FinancialProduct.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["financialProductsAdmin"] }); queryClient.invalidateQueries({ queryKey: ["financialProducts"] }); setEditingId(null); },
  });

  const remove = useMutation({
    mutationFn: id => base44.entities.FinancialProduct.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["financialProductsAdmin"] }); queryClient.invalidateQueries({ queryKey: ["financialProducts"] }); },
  });

  const filtered = products.filter(p => p.category === filterCat);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Financial Products</h2>
          <p className="text-sm text-slate-500">Manage products shown on the Products page</p>
        </div>
        <Button size="sm" onClick={() => { setAdding(true); setEditingId(null); }}>
          <Plus className="h-4 w-4 mr-1" />Add Product
        </Button>
      </div>

      {adding && (
        <div className="mb-4">
          <ProductForm onSave={data => create.mutate(data)} onCancel={() => setAdding(false)} />
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto mb-4 pb-1">
        {CATEGORIES.map(c => (
          <button
            key={c.key}
            onClick={() => setFilterCat(c.key)}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap border transition-all ${
              filterCat === c.key ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-slate-400 py-6 text-center">No products yet. Click "Add Product" to get started.</p>
      ) : (
        <div className="space-y-2">
          {filtered.map(product => (
            <div key={product.id}>
              {editingId === product.id ? (
                <ProductForm
                  initial={product}
                  onSave={data => update.mutate({ id: product.id, data })}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-3 min-w-0">
                    {product.logo_url && <img src={product.logo_url} alt="" className="h-8 w-8 rounded object-contain border border-slate-200 flex-shrink-0" />}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-800 text-sm truncate">{product.name}</span>
                        {product.is_featured && <Star className="h-3 w-3 text-amber-400 fill-amber-400 flex-shrink-0" />}
                        {!product.is_active && <span className="text-xs text-slate-400 bg-slate-200 px-1.5 py-0.5 rounded">Hidden</span>}
                      </div>
                      <p className="text-xs text-slate-400">{product.provider} · {CATEGORIES.find(c => c.key === product.category)?.label}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingId(product.id); setAdding(false); }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700" onClick={() => remove.mutate(product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}