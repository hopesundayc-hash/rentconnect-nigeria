"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, MapPin, Clock } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getTenantInspections } from "@/lib/firebase-firestore";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Inspection } from "@/types";

function InspectionsContent() {
  const { user } = useAuth();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function fetchInspections() {
      try { setInspections(await getTenantInspections(user!.uid)); } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchInspections();
  }, [user]);

  const statusVariant = (s: Inspection["status"]) => s === "pending" ? "warning" : s === "confirmed" ? "success" : s === "cancelled" ? "error" : "neutral";

  if (loading) return <Loader size="lg" text="Loading inspections..." className="py-20" />;
  if (inspections.length === 0) return <EmptyState title="No inspections booked" description="Browse properties and book your first inspection." action={<Link href="/properties" className="btn-primary">Browse Properties</Link>} />;

  return (
    <div className="space-y-4">
      {inspections.map((inspection) => (
        <div key={inspection.id} className="card">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-28 h-24 rounded-xl overflow-hidden bg-gray-100 shrink-0"><img src={inspection.propertyImage || "/placeholder-property.jpg"} alt={inspection.propertyTitle} className="w-full h-full object-cover" /></div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 mb-2"><h3 className="font-semibold">{inspection.propertyTitle}</h3><Badge variant={statusVariant(inspection.status)}>{inspection.status}</Badge></div>
              <p className="text-sm text-muted flex items-center gap-1 mb-1"><MapPin className="h-3 w-3" />{inspection.propertyAddress}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
                <span className="flex items-center gap-1"><CalendarCheck className="h-3.5 w-3.5" />{formatDate(inspection.scheduledDate)}</span>
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{inspection.scheduledTime}</span>
                <span>Fee: {formatCurrency(inspection.amount)}<Badge variant={inspection.paymentStatus === "paid" ? "success" : "warning"} className="ml-2">{inspection.paymentStatus}</Badge></span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TenantInspectionsPage() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl"><h1 className="text-2xl font-bold mb-1">My Inspections</h1><p className="text-muted mb-8">Track your property inspection bookings.</p><InspectionsContent /></div>
    </DashboardLayout>
  );
}
