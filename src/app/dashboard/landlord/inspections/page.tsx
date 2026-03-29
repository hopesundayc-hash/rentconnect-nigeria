"use client";

import React, { useEffect, useState } from "react";
import { CalendarCheck, CheckCircle, XCircle, MapPin } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getLandlordInspections, updateInspectionStatus } from "@/lib/firebase-firestore";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import { formatCurrency, formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import type { Inspection } from "@/types";

function InspectionsContent() {
  const { user } = useAuth();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function fetchInspections() {
      try { setInspections(await getLandlordInspections(user!.uid)); } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchInspections();
  }, [user]);

  const handleStatusUpdate = async (id: string, status: Inspection["status"]) => {
    try { await updateInspectionStatus(id, status); setInspections((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i))); toast.success(`Inspection ${status}`); } catch { toast.error("Failed to update status"); }
  };

  const statusVariant = (s: Inspection["status"]) => s === "pending" ? "warning" : s === "confirmed" ? "success" : s === "cancelled" ? "error" : "neutral";

  if (loading) return <Loader size="lg" text="Loading inspections..." className="py-20" />;
  if (inspections.length === 0) return <EmptyState title="No inspection requests" description="When tenants book inspections for your properties, they'll appear here." />;

  return (
    <div className="space-y-4">
      {inspections.map((inspection) => (
        <div key={inspection.id} className="card">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-24 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
              <img src={inspection.propertyImage || "/placeholder-property.jpg"} alt={inspection.propertyTitle} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div><h3 className="font-semibold">{inspection.propertyTitle}</h3><p className="text-sm text-muted flex items-center gap-1"><MapPin className="h-3 w-3" />{inspection.propertyAddress}</p></div>
                <Badge variant={statusVariant(inspection.status)}>{inspection.status}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted mb-4">
                <span className="flex items-center gap-1"><CalendarCheck className="h-3.5 w-3.5" />{formatDate(inspection.scheduledDate)} at {inspection.scheduledTime}</span>
                <span>Tenant: {inspection.tenantName}</span>
                <span>Fee: {formatCurrency(inspection.amount)}<Badge variant={inspection.paymentStatus === "paid" ? "success" : "warning"} className="ml-2">{inspection.paymentStatus}</Badge></span>
              </div>
              {inspection.status === "pending" && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleStatusUpdate(inspection.id, "confirmed")}><CheckCircle className="h-3.5 w-3.5" />Confirm</Button>
                  <Button size="sm" variant="danger" onClick={() => handleStatusUpdate(inspection.id, "cancelled")}><XCircle className="h-3.5 w-3.5" />Decline</Button>
                </div>
              )}
              {inspection.status === "confirmed" && (
                <Button size="sm" variant="secondary" onClick={() => handleStatusUpdate(inspection.id, "completed")}><CheckCircle className="h-3.5 w-3.5" />Mark as Completed</Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LandlordInspectionsPage() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl"><h1 className="text-2xl font-bold mb-1">Inspection Requests</h1><p className="text-muted mb-8">Manage inspection requests from potential tenants.</p><InspectionsContent /></div>
    </DashboardLayout>
  );
}
