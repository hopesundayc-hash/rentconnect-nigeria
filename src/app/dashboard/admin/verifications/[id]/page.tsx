"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, CheckCircle, XCircle, FileText, Video, User } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getVerification, approveVerification, rejectVerification } from "@/lib/firebase-firestore";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import Loader from "@/components/ui/Loader";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import type { VerificationSubmission } from "@/types";

function ReviewContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [submission, setSubmission] = useState<VerificationSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    if (!params.id) return;
    async function fetchSubmission() {
      try {
        const data = await getVerification(params.id as string);
        setSubmission(data);
      } catch { toast.error("Error loading verification"); }
      setLoading(false);
    }
    fetchSubmission();
  }, [params.id]);

  const handleApprove = async () => {
    if (!user || !submission) return;
    setActionLoading(true);
    try {
      await approveVerification(submission.id, user.uid);
      toast.success("Landlord verified successfully!");
      router.push("/dashboard/admin/verifications");
    } catch { toast.error("Failed to approve"); }
    setActionLoading(false);
  };

  const handleReject = async () => {
    if (!user || !submission || !rejectReason.trim()) { toast.error("Please provide a reason"); return; }
    setActionLoading(true);
    try {
      await rejectVerification(submission.id, user.uid, rejectReason);
      toast.success("Verification rejected");
      router.push("/dashboard/admin/verifications");
    } catch { toast.error("Failed to reject"); }
    setActionLoading(false);
  };

  if (user?.role !== "admin") return <div className="py-20 text-center"><h2 className="text-xl font-semibold">Access Denied</h2></div>;
  if (loading) return <Loader size="lg" text="Loading submission..." className="py-20" />;
  if (!submission) return <div className="py-20 text-center"><h2 className="text-xl font-semibold">Submission not found</h2></div>;

  return (
    <div className="max-w-4xl">
      <Link href="/dashboard/admin/verifications" className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground mb-6"><ArrowLeft className="h-4 w-4" />Back to Verifications</Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold mb-1">Review Verification</h1>
          <p className="text-muted">{submission.landlordName} &middot; {submission.landlordEmail}</p>
        </div>
        <Badge variant={submission.status === "pending" ? "warning" : submission.status === "approved" ? "success" : "error"}>
          {submission.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center gap-2 mb-3"><User className="h-5 w-5 text-primary" /><h3 className="font-semibold">ID Document</h3></div>
          <div className="rounded-lg overflow-hidden bg-gray-100 aspect-[4/3]">
            <img src={submission.idDocumentUrl} alt="ID Document" className="w-full h-full object-contain" />
          </div>
          <a href={submission.idDocumentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary mt-2 inline-block hover:underline">Open full size &rarr;</a>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-3"><Video className="h-5 w-5 text-primary" /><h3 className="font-semibold">Verification Video</h3></div>
          <div className="rounded-lg overflow-hidden bg-gray-100 aspect-[4/3]">
            <video src={submission.videoUrl} controls className="w-full h-full object-contain" />
          </div>
          <a href={submission.videoUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary mt-2 inline-block hover:underline">Open full size &rarr;</a>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-3"><FileText className="h-5 w-5 text-primary" /><h3 className="font-semibold">Ownership Document</h3></div>
          <div className="rounded-lg overflow-hidden bg-gray-100 aspect-[4/3]">
            <img src={submission.ownershipDocUrl} alt="Ownership Document" className="w-full h-full object-contain" />
          </div>
          <a href={submission.ownershipDocUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary mt-2 inline-block hover:underline">Open full size &rarr;</a>
        </div>
      </div>

      <div className="card mb-6">
        <h3 className="font-semibold mb-3">Submission Details</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-muted">Name</p><p className="font-medium">{submission.landlordName}</p></div>
          <div><p className="text-muted">Email</p><p className="font-medium">{submission.landlordEmail}</p></div>
          <div><p className="text-muted">Phone</p><p className="font-medium">{submission.landlordPhone}</p></div>
          <div><p className="text-muted">Submitted</p><p className="font-medium">{formatDate(submission.createdAt)}</p></div>
        </div>
      </div>

      {submission.status === "pending" && (
        <div className="flex gap-3">
          <Button onClick={handleApprove} loading={actionLoading}><CheckCircle className="h-4 w-4" />Approve Verification</Button>
          <Button variant="danger" onClick={() => setShowRejectModal(true)}><XCircle className="h-4 w-4" />Reject</Button>
        </div>
      )}

      {submission.status === "rejected" && submission.rejectionReason && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200"><p className="font-medium text-red-800 text-sm">Rejection Reason</p><p className="text-sm text-red-700 mt-1">{submission.rejectionReason}</p></div>
      )}

      <Modal isOpen={showRejectModal} onClose={() => setShowRejectModal(false)} title="Reject Verification" size="sm">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-1.5">Reason for rejection</label><textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" placeholder="Explain why this verification is being rejected..." /></div>
          <div className="flex gap-3"><Button variant="secondary" onClick={() => setShowRejectModal(false)} className="flex-1">Cancel</Button><Button variant="danger" onClick={handleReject} loading={actionLoading} className="flex-1">Reject</Button></div>
        </div>
      </Modal>
    </div>
  );
}

export default function ReviewVerificationPage() {
  return <DashboardLayout><ReviewContent /></DashboardLayout>;
}
