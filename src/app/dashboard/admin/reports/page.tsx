"use client";

import React, { useEffect, useState } from "react";
import { Flag, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getReports, updateReportStatus } from "@/lib/firebase-firestore";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Loader from "@/components/ui/Loader";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import { reportReasonLabels } from "@/types";
import toast from "react-hot-toast";
import type { Report } from "@/types";

function ReportsContent() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "reviewed" | "resolved" | "dismissed">("pending");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    async function fetchData() {
      try { setReports(await getReports()); } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchData();
  }, [user]);

  const handleUpdateStatus = async (status: Report["status"]) => {
    if (!selectedReport) return;
    setActionLoading(true);
    try {
      await updateReportStatus(selectedReport.id, status, adminNotes);
      setReports((prev) => prev.map((r) => r.id === selectedReport.id ? { ...r, status, adminNotes } : r));
      toast.success(`Report ${status}`);
      setSelectedReport(null);
      setAdminNotes("");
    } catch { toast.error("Failed to update report"); }
    setActionLoading(false);
  };

  if (user?.role !== "admin") return <div className="py-20 text-center"><h2 className="text-xl font-semibold">Access Denied</h2></div>;
  if (loading) return <Loader size="lg" text="Loading reports..." className="py-20" />;

  const filtered = filter === "all" ? reports : reports.filter((r) => r.status === filter);

  const statusBadge = (s: Report["status"]) => {
    if (s === "pending") return <Badge variant="warning"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    if (s === "reviewed") return <Badge variant="info">Reviewed</Badge>;
    if (s === "resolved") return <Badge variant="success"><CheckCircle className="h-3 w-3 mr-1" />Resolved</Badge>;
    return <Badge variant="neutral"><XCircle className="h-3 w-3 mr-1" />Dismissed</Badge>;
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-1">Reports</h1>
      <p className="text-muted mb-6">Review and manage user and listing reports.</p>

      <div className="flex gap-2 mb-6 flex-wrap">
        {(["pending", "reviewed", "resolved", "dismissed", "all"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${filter === f ? "bg-primary text-white" : "bg-surface-dark text-muted hover:text-foreground"}`}>
            {f} ({f === "all" ? reports.length : reports.filter((r) => r.status === f).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No ${filter} reports`} description="No reports match this filter." />
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div key={r.id} className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedReport(r)}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1"><Flag className="h-4 w-4 text-error" /><p className="font-semibold">{r.targetName}</p></div>
                  <div className="flex items-center gap-3 text-sm text-muted mb-1">
                    <span className="capitalize">{r.targetType}</span>
                    <span>&middot;</span>
                    <span>{reportReasonLabels[r.reason]}</span>
                  </div>
                  <p className="text-xs text-muted">Reported by {r.reporterName} &middot; {formatDate(r.createdAt)}</p>
                  {r.description && <p className="text-sm text-muted mt-2 line-clamp-2">{r.description}</p>}
                </div>
                {statusBadge(r.status)}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!selectedReport} onClose={() => setSelectedReport(null)} title="Review Report" size="md">
        {selectedReport && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-surface">
              <p className="font-medium text-sm">{selectedReport.targetName}</p>
              <p className="text-xs text-muted capitalize">{selectedReport.targetType} &middot; {reportReasonLabels[selectedReport.reason]}</p>
            </div>
            <div><p className="text-sm font-medium mb-1">Reporter</p><p className="text-sm text-muted">{selectedReport.reporterName}</p></div>
            <div><p className="text-sm font-medium mb-1">Description</p><p className="text-sm text-muted">{selectedReport.description || "No description provided"}</p></div>
            {selectedReport.evidence.length > 0 && (
              <div><p className="text-sm font-medium mb-1">Evidence</p><div className="flex gap-2">{selectedReport.evidence.map((url, i) => (<a key={i} href={url} target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100"><img src={url} alt={`Evidence ${i + 1}`} className="w-full h-full object-cover" /></a>))}</div></div>
            )}
            <div><label className="block text-sm font-medium mb-1.5">Admin Notes</label><textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} rows={3} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" placeholder="Add notes about this report..." /></div>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setSelectedReport(null)} className="flex-1">Close</Button>
              <Button variant="danger" onClick={() => handleUpdateStatus("dismissed")} loading={actionLoading} className="flex-1"><XCircle className="h-4 w-4" />Dismiss</Button>
              <Button onClick={() => handleUpdateStatus("resolved")} loading={actionLoading} className="flex-1"><CheckCircle className="h-4 w-4" />Resolve</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function AdminReportsPage() {
  return <DashboardLayout><ReportsContent /></DashboardLayout>;
}
