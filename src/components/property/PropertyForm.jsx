import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, MapPin, Upload, Loader2, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { compressImage } from "@/lib/compressImage";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const CURRENCIES = ["SGD","USD","EUR","GBP","JPY","AUD","CAD","CHF","CNY","HKD","MYR","THB","IDR","PHP","VND","KRW","INR"];

// Imperatively fly the map to a new location without remounting
function MapFlyTo({ lat, lng }) {
    const map = useMap();
    useEffect(() => {
        if (lat && lng) {
            map.flyTo([lat, lng], 15, { duration: 1 });
        }
    }, [lat, lng]);
    return null;
}

function ClickHandler({ onPick }) {
    useMapEvents({
        click(e) { onPick(e.latlng.lat, e.latlng.lng); }
    });
    return null;
}

function Field({ label, children, hint }) {
    return (
        <div>
            <Label className="text-sm font-medium text-slate-700 mb-1 block">{label}</Label>
            {children}
            {hint && <p className="text-xs text-slate-400 mt-0.5">{hint}</p>}
        </div>
    );
}

export default function PropertyForm({ initialData, onSubmit, onCancel }) {
    const isEdit = !!initialData?.id;
    const [form, setForm] = useState({
        photo_url: "",
        name: "",
        location_address: "",
        location_lat: null,
        location_lng: null,
        property_type: "leasehold",
        layout_sqft: "",
        currency: "MYR",
        net_price: "",
        market_price: "",
        rental: "",
        bank: "",
        loan_amount: "",
        instalment: "",
        misc_charges: "",
        insurance_type: "none",
        ...initialData,
    });
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");
    // flyTarget triggers the MapFlyTo component when set
    const [flyTarget, setFlyTarget] = useState(
        initialData?.location_lat ? { lat: initialData.location_lat, lng: initialData.location_lng } : null
    );
    const fileRef = useRef(null);

    const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

    const capitalGain = (parseFloat(form.market_price) || 0) - (parseFloat(form.net_price) || 0);
    const roi = form.net_price && form.rental
        ? (((parseFloat(form.rental) || 0) * 12) / (parseFloat(form.net_price) || 1)) * 100
        : null;

    const handlePhoto = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingPhoto(true);
        const compressed = await compressImage(file);
        const { file_url } = await base44.integrations.Core.UploadFile({ file: compressed });
        set("photo_url", file_url);
        setUploadingPhoto(false);
    };

    const handleAddressSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setSearching(true);
        setSearchError("");
        const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`,
            { headers: { "Accept-Language": "en" } }
        );
        const data = await res.json();
        if (data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lng = parseFloat(data[0].lon);
            set("location_lat", lat);
            set("location_lng", lng);
            if (!form.location_address) set("location_address", data[0].display_name);
            setFlyTarget({ lat, lng });
        } else {
            setSearchError("Address not found. Try a different search.");
        }
        setSearching(false);
    };

    const handleMapClick = (lat, lng) => {
        set("location_lat", lat);
        set("location_lng", lng);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const data = {
            ...form,
            layout_sqft: form.layout_sqft ? parseFloat(form.layout_sqft) : undefined,
            net_price: form.net_price ? parseFloat(form.net_price) : undefined,
            market_price: form.market_price ? parseFloat(form.market_price) : undefined,
            rental: form.rental ? parseFloat(form.rental) : undefined,
            loan_amount: form.loan_amount ? parseFloat(form.loan_amount) : undefined,
            instalment: form.instalment ? parseFloat(form.instalment) : undefined,
            misc_charges: form.misc_charges ? parseFloat(form.misc_charges) : undefined,
        };
        await onSubmit(data);
        setSaving(false);
    };

    const defaultCenter = form.location_lat && form.location_lng
        ? [form.location_lat, form.location_lng]
        : [3.1390, 101.6869];

    return (
        <div className="bg-white rounded-2xl shadow-2xl flex flex-col" style={{ maxHeight: "calc(100dvh - 128px)" }}>
            {/* Sticky Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Edit Property" : "Add Property"}</h2>
                <button onClick={onCancel} className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-50">
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* Single scrollable body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

                {/* ── Property Information ── */}
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Property Information</p>

                {/* Photo */}
                <Field label="Profile Photo">
                    <div className="flex items-center gap-3">
                        {form.photo_url && (
                            <img src={form.photo_url} alt="property" className="h-16 w-20 rounded-xl object-cover border border-slate-200" />
                        )}
                        <button type="button" onClick={() => fileRef.current?.click()}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 text-sm text-slate-500 hover:bg-slate-50 transition-colors">
                            {uploadingPhoto ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                            {uploadingPhoto ? "Uploading…" : "Upload Photo"}
                        </button>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
                    </div>
                </Field>

                <Field label="Property Name *">
                    <Input value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Seri Utama Condo Unit A" required />
                </Field>

                {/* Location */}
                <Field label="Location" hint="Type an address and hit Find, or click directly on the map">
                    <Input
                        value={form.location_address}
                        onChange={e => set("location_address", e.target.value)}
                        placeholder="Address / area description"
                        className="mb-2"
                    />
                    {/* Address search — does NOT use form submit to avoid page refresh */}
                    <div className="flex gap-2 mb-2">
                        <Input
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAddressSearch(e); } }}
                            placeholder="Search address to pinpoint on map…"
                            className="flex-1 text-sm"
                        />
                        <Button type="button" size="sm" variant="outline" disabled={searching} onClick={handleAddressSearch} className="shrink-0 gap-1">
                            {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                            Find
                        </Button>
                    </div>
                    {searchError && <p className="text-xs text-rose-500 mb-2">{searchError}</p>}

                    {/* Map — never remounts; MapFlyTo animates to new coords */}
                    <MapContainer
                        center={defaultCenter}
                        zoom={form.location_lat && form.location_lng ? 14 : 6}
                        style={{ height: 200, borderRadius: 12 }}
                    >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <ClickHandler onPick={handleMapClick} />
                        {flyTarget && <MapFlyTo lat={flyTarget.lat} lng={flyTarget.lng} />}
                        {form.location_lat && form.location_lng && (
                            <Marker position={[form.location_lat, form.location_lng]} />
                        )}
                    </MapContainer>

                    {form.location_lat && (
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {form.location_lat.toFixed(5)}, {form.location_lng.toFixed(5)}
                        </p>
                    )}
                </Field>

                <div className="grid grid-cols-2 gap-4">
                    <Field label="Property Type">
                        <Select value={form.property_type} onValueChange={v => set("property_type", v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="leasehold">Leasehold</SelectItem>
                                <SelectItem value="freehold">Freehold</SelectItem>
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field label="Layout (sqft)">
                        <Input type="number" value={form.layout_sqft} onChange={e => set("layout_sqft", e.target.value)} placeholder="e.g. 1200" min="0" />
                    </Field>
                </div>

                <Field label="Currency">
                    <Select value={form.currency} onValueChange={v => set("currency", v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </Field>

                <div className="grid grid-cols-2 gap-4">
                    <Field label={`Net Price (${form.currency})`}>
                        <Input type="number" value={form.net_price} onChange={e => set("net_price", e.target.value)} placeholder="0" min="0" />
                    </Field>
                    <Field label={`Market Price (${form.currency})`}>
                        <Input type="number" value={form.market_price} onChange={e => set("market_price", e.target.value)} placeholder="0" min="0" />
                    </Field>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Field label={`Capital Gain (${form.currency})`}>
                        <div className={`h-10 px-3 flex items-center rounded-lg border text-sm font-semibold ${capitalGain >= 0 ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"}`}>
                            {capitalGain >= 0 ? "+" : ""}{capitalGain.toLocaleString(undefined, { maximumFractionDigits: 2 })} {form.currency}
                        </div>
                    </Field>
                    <Field label="ROI (annual / net price)">
                        <div className="h-10 px-3 flex items-center rounded-lg border bg-slate-50 border-slate-200 text-sm font-semibold text-slate-700">
                            {roi != null ? `${roi.toFixed(2)}%` : "—"}
                        </div>
                    </Field>
                </div>

                <Field label={`Monthly Rental (${form.currency})`} hint="Auto-synced to Transactions as income">
                    <Input type="number" value={form.rental} onChange={e => set("rental", e.target.value)} placeholder="0" min="0" />
                </Field>

                {/* ── Financing Information ── */}
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 pt-2">Financing Information</p>

                <Field label="Bank">
                    <Input value={form.bank} onChange={e => set("bank", e.target.value)} placeholder="e.g. Maybank, CIMB" />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                    <Field label={`Loan Amount (${form.currency})`} hint="Auto-synced to Liabilities">
                        <Input type="number" value={form.loan_amount} onChange={e => set("loan_amount", e.target.value)} placeholder="0" min="0" />
                    </Field>
                    <Field label={`Monthly Instalment (${form.currency})`} hint="Auto-synced to Transactions">
                        <Input type="number" value={form.instalment} onChange={e => set("instalment", e.target.value)} placeholder="0" min="0" />
                    </Field>
                </div>

                <Field label={`Recurring Misc Charges (${form.currency})/mo`}>
                    <Input type="number" value={form.misc_charges} onChange={e => set("misc_charges", e.target.value)} placeholder="0" min="0" />
                </Field>

                <Field label="Insurance Type">
                    <Select value={form.insurance_type} onValueChange={v => set("insurance_type", v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="MRTA">MRTA</SelectItem>
                            <SelectItem value="MRTT">MRTT</SelectItem>
                            <SelectItem value="MLTA">MLTA</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>

                {/* Actions */}
                <div className="flex gap-3 pt-2 pb-2">
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
                    <Button type="submit" disabled={saving} className="flex-1 bg-slate-900 hover:bg-slate-800 text-white">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        {isEdit ? "Save Changes" : "Add Property"}
                    </Button>
                </div>
            </form>
        </div>
    );
}