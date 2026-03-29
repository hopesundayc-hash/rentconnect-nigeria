"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Clock, CheckCircle, XCircle } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getAllVerifications } from "@/lib/firebase-firestore";
import Badge from "@/components/ui/Badge";
import Loader from "@/components/ui/Loader";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import type { VerificationSubmission } from "@/types";

function VerificationsContent() {
  const { user } = useAuth();
  const [verifications, setVerifications] = useState<VerificationSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    async function fetchData() {
      try { setVerifications(await getAllVerifications()); } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchData();
  }, [user]);

  if (user?.role !== "admin") return <div className="py-20 text-center"><h2 className="text-xl font-semibold">Access Denied</h2></div>;
  if (loading) return <Loader size="lg" text="Loading verifications..." className="py-20" />;

  const filtered = filter === "all" ? verifications : verifications.filter((v) => v.status === filter);

  const statusBadge = (s: VerificationSubmission["status"]) => {
    if (s === "pending") return <Badge variant="warning"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    if (s === "approved") return <Badge variant="success"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
    return <Badge variant="error"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-1">Verification Requests</h1>
      <p className="text-muted mb-6">Review and approve landlord identity verifications.</p>

      <div className="flex gap-2 mb-6">
        {(["pending", "approved", "rejected", "all"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${filter === f ? "bg-primary text-white" : "bg-surface-dark text-muted hover:text-foreground"}`}>{f} ({f === "all" ? verifications.length : verifications.filter((v) => v.status === f).length})</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No ${filter} verifications`} description="No verification requests match this filter." />
      ) : (
        <div className="space-y-3">
          {filtered.map((v) => (
            <Link key={v.id} href={`/dashboard/admin/verifications/${v.id}`} className="card flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center gap-2 mb-1"><Shield className="h-4 w-4 text-primary" /><p className="font-semibold">{v.landlordName}</p></div>
                <p className="text-sm text-muted">{v.landlordEmail}</p>
                <p className="text-xs text-muted mt-1">Submitted: {formatDate(v.createdAt)}</p>
              </div>
              {statusBadge(v.status)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminVerificationsPage() {
  return <DashboardLayout><VerificationsContent /></DashboardLayout>;
}
