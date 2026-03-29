"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, MapPin, Eye, Pencil, Trash2, Bed, Bath } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getLandlordProperties, deleteProperty } from "@/lib/firebase-firestore";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import { formatCurrency, getPropertyTypeLabel } from "@/lib/utils";
import toast from "react-hot-toast";
import type { Property } from "@/types";

function PropertiesContent() {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function fetchProperties() {
      try { setProperties(await getLandlordProperties(user!.uid)); } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchProperties();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this property?")) return;
    try { await deleteProperty(id); setProperties((prev) => prev.filter((p) => p.id !== id)); toast.success("Property deleted"); } catch { toast.error("Failed to delete property"); }
  };

  if (loading) return <Loader size="lg" text="Loading properties..." className="py-20" />;
  if (properties.length === 0) return <EmptyState title="No properties listed" description="Start listing your properties to connect with potential tenants." action={<Link href="/dashboard/landlord/properties/new" className="btn-primary"><PlusCircle className="h-4 w-4" />Add Your First Property</Link>} />;

  return (
    <div className="space-y-4">
      {properties.map((property) => (
        <div key={property.id} className="card flex flex-col sm:flex-row gap-4 hover:shadow-md transition-shadow">
          <div className="w-full sm:w-48 h-36 rounded-xl overflow-hidden bg-gray-100 shrink-0">
            <img src={property.coverImage || property.images?.[0] || "/placeholder-property.jpg"} alt={property.title} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={property.isAvailable ? "success" : "error"}>{property.isAvailable ? "Available" : "Occupied"}</Badge>
                  <Badge variant="neutral">{getPropertyTypeLabel(property.propertyType)}</Badge>
                </div>
                <h3 className="font-semibold text-lg truncate">{property.title}</h3>
              </div>
              <p className="text-xl font-bold text-primary shrink-0">
                {formatCurrency(property.price)}<span className="text-sm font-normal text-muted">/{property.priceType === "yearly" ? "yr" : "mo"}</span>
              </p>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted mt-1"><MapPin className="h-3.5 w-3.5" />{property.city}, {property.state}</div>
            <div className="flex items-center gap-4 text-sm text-muted mt-2">
              <span className="flex items-center gap-1"><Bed className="h-3.5 w-3.5" />{property.bedrooms} beds</span>
              <span className="flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{property.bathrooms} baths</span>
              <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{property.views} views</span>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <Link href={`/dashboard/landlord/properties/${property.id}/edit`} className="btn-ghost text-sm"><Pencil className="h-3.5 w-3.5" />Edit</Link>
              <Link href={`/properties/${property.id}`} className="btn-ghost text-sm"><Eye className="h-3.5 w-3.5" />View</Link>
              <button onClick={() => handleDelete(property.id)} className="btn-ghost text-sm text-error hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" />Delete</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LandlordPropertiesPage() {
  return (
    <DashboardLayout>
      <div className="max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div><h1 className="text-2xl font-bold mb-1">My Properties</h1></div>
          <Link href="/dashboard/landlord/properties/new" className="btn-primary"><PlusCircle className="h-4 w-4" />Add Property</Link>
        </div>
        <PropertiesContent />
      </div>
    </DashboardLayout>
  );
}
