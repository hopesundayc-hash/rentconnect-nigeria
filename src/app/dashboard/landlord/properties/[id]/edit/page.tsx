"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Pencil, Save } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { updateProperty } from "@/lib/firebase-firestore";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { nigerianStates, propertyTypes, amenityOptions } from "@/data/nigerian-states";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import type { Property, PropertyType, PriceType, Amenity } from "@/types";

function EditContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", propertyType: "apartment" as PropertyType, bedrooms: 1, bathrooms: 1, price: 0, priceType: "yearly" as PriceType, state: "", city: "", address: "", isAvailable: true });
  const [amenities, setAmenities] = useState<Amenity[]>([]);

  useEffect(() => {
    if (!params.id) return;
    async function fetchProperty() {
      try {
        const docSnap = await getDoc(doc(db, "properties", params.id as string));
        if (docSnap.exists()) {
          const data = docSnap.data() as Property;
          if (data.landlordId !== user?.uid) { toast.error("You can only edit your own properties"); router.push("/dashboard/landlord/properties"); return; }
          setProperty(data);
          setForm({ title: data.title, description: data.description, propertyType: data.propertyType, bedrooms: data.bedrooms, bathrooms: data.bathrooms, price: data.price, priceType: data.priceType, state: data.state, city: data.city, address: data.address, isAvailable: data.isAvailable });
          setAmenities(data.amenities || []);
        }
      } catch { toast.error("Error loading property"); }
      setLoading(false);
    }
    fetchProperty();
  }, [params.id, user, router]);

  const cities = form.state ? nigerianStates.find((s) => s.name.toLowerCase() === form.state.toLowerCase())?.cities || [] : [];
  const toggleAmenity = (amenity: Amenity) => setAmenities((prev) => prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try { await updateProperty(params.id as string, { ...form, amenities }); toast.success("Property updated!"); router.push("/dashboard/landlord/properties"); } catch { toast.error("Failed to update"); }
    setSaving(false);
  };

  if (loading) return <Loader size="lg" text="Loading property..." className="py-20" />;
  if (!property) return <div className="text-center py-20"><h2 className="text-xl font-semibold mb-2">Property not found</h2></div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">Basic Information</h2>
        <Input label="Property Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <div><label className="block text-sm font-medium mb-1.5">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" required /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Property Type" options={propertyTypes} value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value as PropertyType })} />
          <Select label="Price Period" options={[{ value: "yearly", label: "Per Year" }, { value: "monthly", label: "Per Month" }]} value={form.priceType} onChange={(e) => setForm({ ...form, priceType: e.target.value as PriceType })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className="block text-sm font-medium mb-1.5">Price (₦)</label><input type="number" value={form.price || ""} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" required /></div>
          <div><label className="block text-sm font-medium mb-1.5">Bedrooms</label><input type="number" min={0} value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></div>
          <div><label className="block text-sm font-medium mb-1.5">Bathrooms</label><input type="number" min={0} value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></div>
        </div>
        <div className="flex items-center gap-3"><label className="block text-sm font-medium">Availability</label>
          <button type="button" onClick={() => setForm({ ...form, isAvailable: !form.isAvailable })} className={cn("relative w-11 h-6 rounded-full transition-colors", form.isAvailable ? "bg-primary" : "bg-gray-300")}>
            <span className={cn("absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform", form.isAvailable ? "translate-x-5" : "")} />
          </button>
          <span className="text-sm text-muted">{form.isAvailable ? "Available" : "Occupied"}</span>
        </div>
      </div>
      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">Location</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="State" options={nigerianStates.map((s) => ({ value: s.name, label: s.name }))} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value, city: "" })} />
          <Select label="City" options={cities.map((c) => ({ value: c, label: c }))} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} disabled={!form.state} />
        </div>
        <Input label="Full Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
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
      <div className="flex gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" loading={saving}><Save className="h-4 w-4" />Save Changes</Button>
      </div>
    </form>
  );
}

export default function EditPropertyPage() {
  return <DashboardLayout><div className="max-w-3xl"><h1 className="text-2xl font-bold mb-1">Edit Property</h1><p className="text-muted mb-8">Update your property listing details.</p><EditContent /></div></DashboardLayout>;
}
