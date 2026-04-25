import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, TrendingUp, Upload, X, Mail } from "lucide-react";
import { motion } from "framer-motion";

export default function InvestmentProductManager() {
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const queryClient = useQueryClient();

    const [formData, setFormData] = useState({
        name: "",
        category: "stocks",
        description: "",
        ticker_symbol: "",
        expected_return: "",
        risk_level: "medium",
        min_investment: "",
        currency: "SGD",
        logo_url: "",
        contact_us: "",
        is_active: true
    });
    const [uploading, setUploading] = useState(false);

    const { data: products = [] } = useQuery({
        queryKey: ['investmentProducts'],
        queryFn: () => base44.entities.InvestmentProduct.list()
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.InvestmentProduct.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['investmentProducts'] });
            resetForm();
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.InvestmentProduct.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['investmentProducts'] });
            resetForm();
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.InvestmentProduct.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['investmentProducts'] });
        }
    });

    const resetForm = () => {
        setFormData({
            name: "",
            category: "stocks",
            description: "",
            ticker_symbol: "",
            expected_return: "",
            risk_level: "medium",
            min_investment: "",
            currency: "SGD",
            logo_url: "",
            contact_us: "",
            is_active: true
        });
        setEditingProduct(null);
        setShowForm(false);
    };

    const handleLogoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            setFormData({ ...formData, logo_url: file_url });
        } catch (error) {
            console.error("Failed to upload logo:", error);
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {
            ...formData,
            expected_return: parseFloat(formData.expected_return),
            min_investment: parseFloat(formData.min_investment)
        };

        if (editingProduct) {
            updateMutation.mutate({ id: editingProduct.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (product) => {
        setFormData(product);
        setEditingProduct(product);
        setShowForm(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-slate-900">Investment Products</h3>
                    <p className="text-sm text-slate-500">Manage products that appear in user recommendations</p>
                </div>
                <Button onClick={() => setShowForm(!showForm)} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                </Button>
            </div>

            {showForm && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-200 rounded-lg p-6"
                >
                    <h4 className="font-semibold text-slate-900 mb-4">
                        {editingProduct ? "Edit Product" : "New Product"}
                    </h4>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label>Product Name</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Category</Label>
                                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="stocks">Stocks</SelectItem>
                                        <SelectItem value="etf">ETF</SelectItem>
                                        <SelectItem value="unit_trust">Unit Trust</SelectItem>
                                        <SelectItem value="real_estate">Real Estate/REIT</SelectItem>
                                        <SelectItem value="commodities">Commodities</SelectItem>
                                        <SelectItem value="bonds">Bonds</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div>
                            <Label>Description</Label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={3}
                            />
                        </div>

                        <div>
                            <Label>Brand Logo</Label>
                            <div className="mt-2">
                                {formData.logo_url ? (
                                    <div className="relative inline-block">
                                        <img 
                                            src={formData.logo_url} 
                                            alt="Logo" 
                                            className="h-20 w-20 object-contain border border-slate-200 rounded-lg"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, logo_url: "" })}
                                            className="absolute -top-2 -right-2 p-1 bg-rose-500 text-white rounded-full hover:bg-rose-600"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="flex items-center justify-center w-full h-20 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-slate-400 transition-colors">
                                        <div className="flex flex-col items-center gap-1">
                                            <Upload className="h-5 w-5 text-slate-400" />
                                            <span className="text-xs text-slate-500">
                                                {uploading ? "Uploading..." : "Upload logo"}
                                            </span>
                                        </div>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleLogoUpload}
                                            disabled={uploading}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <Label>Ticker Symbol</Label>
                                <Input
                                    value={formData.ticker_symbol}
                                    onChange={(e) => setFormData({ ...formData, ticker_symbol: e.target.value })}
                                    placeholder="e.g., AAPL"
                                />
                            </div>
                            <div>
                                <Label>Expected Return (%)</Label>
                                <Input
                                    type="number"
                                    step="0.1"
                                    value={formData.expected_return}
                                    onChange={(e) => setFormData({ ...formData, expected_return: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Risk Level</Label>
                                <Select value={formData.risk_level} onValueChange={(v) => setFormData({ ...formData, risk_level: v })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <Label>Min Investment</Label>
                                <Input
                                    type="number"
                                    value={formData.min_investment}
                                    onChange={(e) => setFormData({ ...formData, min_investment: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Currency</Label>
                                <Select value={formData.currency} onValueChange={(v) => setFormData({ ...formData, currency: v })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="SGD">SGD</SelectItem>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="EUR">EUR</SelectItem>
                                        <SelectItem value="GBP">GBP</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end">
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        checked={formData.is_active}
                                        onCheckedChange={(v) => setFormData({ ...formData, is_active: v })}
                                    />
                                    <Label>Active</Label>
                                </div>
                            </div>
                        </div>

                        <div>
                            <Label>Contact Us (email or URL)</Label>
                            <Input
                                value={formData.contact_us}
                                onChange={(e) => setFormData({ ...formData, contact_us: e.target.value })}
                                placeholder="e.g., invest@company.com or https://company.com/contact"
                            />
                        </div>

                        <div className="flex gap-2">
                            <Button type="submit">
                                {editingProduct ? "Update" : "Create"}
                            </Button>
                            <Button type="button" variant="outline" onClick={resetForm}>
                                Cancel
                            </Button>
                        </div>
                    </form>
                </motion.div>
            )}

            <div className="grid gap-3">
                {products.map((product) => (
                    <motion.div
                        key={product.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="flex items-start gap-4 min-w-0">
                            {product.logo_url ? (
                                <img 
                                    src={product.logo_url} 
                                    alt={product.name}
                                    className="w-10 h-10 rounded-lg object-contain border border-slate-200 flex-shrink-0"
                                />
                            ) : (
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    product.is_active ? 'bg-emerald-100' : 'bg-slate-100'
                                }`}>
                                    <TrendingUp className={`h-5 w-5 ${
                                        product.is_active ? 'text-emerald-600' : 'text-slate-400'
                                    }`} />
                                </div>
                            )}
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="font-semibold text-slate-900">{product.name}</h4>
                                    {product.ticker_symbol && (
                                        <span className="text-xs text-slate-500">({product.ticker_symbol})</span>
                                    )}
                                    {!product.is_active && (
                                        <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">Inactive</span>
                                    )}
                                </div>
                                <p className="text-sm text-slate-500 break-words">
                                    {product.category} • {product.expected_return}% return • 
                                    Min: {product.currency} {product.min_investment} • {product.risk_level} risk
                                </p>
                                {product.contact_us && (
                                    <a
                                        href={product.contact_us.startsWith("http") ? product.contact_us : `mailto:${product.contact_us}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 mt-0.5 break-all"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <Mail className="h-3 w-3 flex-shrink-0" />
                                        {product.contact_us}
                                    </a>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-2 flex-shrink-0 self-end sm:self-auto">
                            <Button size="sm" variant="ghost" onClick={() => handleEdit(product)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(product.id)}>
                                <Trash2 className="h-4 w-4 text-rose-600" />
                            </Button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}