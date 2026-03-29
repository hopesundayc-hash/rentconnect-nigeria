"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, X, PlusCircle } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { createProperty } from "@/lib/firebase-firestore";
import { uploadPropertyImages } from "@/lib/firebase-storage";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { nigerianStates, propertyTypes, amenityOptions } from "@/data/nigerian-states";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import type { PropertyType, PriceType, Amenity } from "@/types";

function NewPropertyContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ title: "", description: "", propertyType: "apartment" as PropertyType, bedrooms: 1, bathrooms: 1, price: 0, priceType: "yearly" as PriceType, state: "", city: "", address: "" });
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const cities = form.state ? nigerianStates.find((s) => s.name.toLowerCase() === form.state.toLowerCase())?.cities || [] : [];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (files.length + selectedFiles.length > 10) { toast.error("Maximum 10 images allowed"); return; }
    setFiles((prev) => [...prev, ...selectedFiles]);
    selectedFiles.forEach((file) => { const reader = new FileReader(); reader.onload = () => setPreviews((prev) => [...prev, reader.result as string]); reader.readAsDataURL(file); });
  };

  const removeImage = (index: number) => { setFiles((prev) => prev.filter((_, i) => i !== index)); setPreviews((prev) => prev.filter((_, i) => i !== index)); };
  const toggleAmenity = (amenity: Amenity) => setAmenities((prev) => prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error("Please login first"); return; }
    if (!user.isVerified) { toast.error("Please verify your account before listing properties"); return; }
    if (files.length === 0) { toast.error("Please upload at least one image"); return; }
    setLoading(true);
    try {
      const tempId = `temp_${Date.now()}`;
      const imageUrls = await uploadPropertyImages(files, tempId);
      await createProperty({ landlordId: user.uid, landlordName: user.fullName, landlordPhone: user.phone, landlordEmail: user.email, landlordIsVerified: user.isVerified, title: form.title, description: form.description, propertyType: form.propertyType, bedrooms: form.bedrooms, bathrooms: form.bathrooms, price: form.price, priceType: form.priceType, state: form.state, city: form.city, address: form.address, amenities, images: imageUrls, coverImage: imageUrls[0] || "", isAvailable: true });
      toast.success("Property listed successfully!");
      router.push("/dashboard/landlord/properties");
    } catch { toast.error("Failed to create property"); }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">Basic Information</h2>
        <Input label="Property Title" placeholder="e.g., Spacious 2-Bedroom Flat in Lekki" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <div><label className="block text-sm font-medium mb-1.5">Description</label><textarea placeholder="Describe the property in detail..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" required /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Property Type" options={propertyTypes} value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value as PropertyType })} />
          <Select label="Price Period" options={[{ value: "yearly", label: "Per Year" }, { value: "monthly", label: "Per Month" }]} value={form.priceType} onChange={(e) => setForm({ ...form, priceType: e.target.value as PriceType })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className="block text-sm font-medium mb-1.5">Price (₦)</label><input type="number" placeholder="500000" value={form.price || ""} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" required /></div>
          <div><label className="block text-sm font-medium mb-1.5">Bedrooms</label><input type="number" min={0} value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></div>
          <div><label className="block text-sm font-medium mb-1.5">Bathrooms</label><input type="number" min={0} value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></div>
        </div>
      </div>
      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">Location</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="State" options={nigerianStates.map((s) => ({ value: s.name, label: s.name }))} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value, city: "" })} placeholder="Select state" />
          <Select label="City" options={cities.map((c) => ({ value: c, label: c }))} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} disabled={!form.state} placeholder="Select city" />
        </div>
        <Input label="Full Address" placeholder="e.g., 12 Admiralty Way, Lekki Phase 1" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
      </div>
      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">Amenities</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {amenityOptions.map((option) => (
            <button key={option.value} type="button" onClick={() => toggleAmenity(option.value as Amenity)} className={cn("flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all", amenities.includes(option.value as Amenity) ? "border-primary bg-primary/5 text-primary" : "border-border text-muted hover:border-muted-light")}>
              <div className={cn("w-4 h-4 rounded border-2 flex items-center justify-center", amenities.includes(option.value as Amenity) ? "border-primary bg-primary" : "border-muted-light")}>{amenities.includes(option.value as Amenity) && <span className="text-white text-xs">✓</span>}</div>
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">Photos</h2>
        <p className="text-sm text-muted">Upload up to 10 photos. The first image will be the cover photo.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {previews.map((preview, i) => (
            <div key={i} className="relative aspect-square rounded-xl overflow-hidden">
              <img src={preview} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
              <button type="button" onClick={() => removeImage(i)} className="absolute top-2 right-2 p-1 rounded-full bg-black/50 text-white hover:bg-black/70"><X className="h-3.5 w-3.5" /></button>
              {i === 0 && <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-primary text-white text-xs font-medium">Cover</span>}
            </div>
          ))}
          {files.length < 10 && (
            <label className="aspect-square rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
              <Upload className="h-6 w-6 text-muted mb-1" /><span className="text-xs text-muted">Upload</span>
              <input type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
            </label>
          )}
        </div>
      </div>
      <div className="flex gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" loading={loading}><PlusCircle className="h-4 w-4" />List Property</Button>
      </div>
    </form>
  );
}

export default function NewPropertyPage() {
  return (
    <DashboardLayout>
      <div className="max-w-3xl"><h1 className="text-2xl font-bold mb-1">Add New Property</h1><p className="text-muted mb-8">Fill in the details below to list your property.</p><NewPropertyContent /></div>
    </DashboardLayout>
  );
}
