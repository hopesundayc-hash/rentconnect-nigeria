"use client";

import React, { useState } from "react";
import { Flag, AlertTriangle, X, Camera } from "lucide-react";
import Modal from "./Modal";
import Button from "./Button";
import { createReport } from "@/lib/firebase-firestore";
import { uploadReportEvidence } from "@/lib/firebase-storage";
import { reportReasonLabels } from "@/types";
import toast from "react-hot-toast";
import type { ReportReason } from "@/types";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: "property" | "user";
  targetId: string;
  targetName: string;
  reporterId: string;
  reporterName: string;
}

export default function ReportModal({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName,
  reporterId,
  reporterName,
}: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason | "">("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  const reasonOptions: { value: ReportReason; label: string }[] = Object.entries(reportReasonLabels).map(([value, label]) => ({ value: value as ReportReason, label }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (files.length + selected.length > 3) { toast.error("Maximum 3 evidence images"); return; }
    setFiles((prev) => [...prev, ...selected]);
  };

  const removeFile = (index: number) => setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async () => {
    if (!reason) { toast.error("Please select a reason"); return; }
    setLoading(true);
    try {
      const evidenceUrls: string[] = [];
      for (const file of files) {
        const url = await uploadReportEvidence(file, reporterId);
        evidenceUrls.push(url);
      }
      await createReport({
        reporterId,
        reporterName,
        targetType,
        targetId,
        targetName,
        reason: reason as ReportReason,
        description,
        evidence: evidenceUrls,
      });
      toast.success("Report submitted. Our team will review it.");
      setReason("");
      setDescription("");
      setFiles([]);
      onClose();
    } catch { toast.error("Failed to submit report"); }
    setLoading(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Report ${targetType === "property" ? "Listing" : "User"}`} size="md">
      <div className="space-y-5">
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <p className="text-xs text-red-700">Reporting: <strong>{targetName}</strong>. False reports may result in account restrictions.</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Reason *</label>
          <select value={reason} onChange={(e) => setReason(e.target.value as ReportReason)} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
            <option value="">Select a reason</option>
            {reasonOptions.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" placeholder="Provide more details about this report..." />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Evidence (optional, max 3)</label>
          <div className="flex gap-2 flex-wrap">
            {files.map((f, i) => (
              <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                <img src={URL.createObjectURL(f)} alt={`Evidence ${i + 1}`} className="w-full h-full object-cover" />
                <button onClick={() => removeFile(i)} className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-black/50 text-white"><X className="h-3 w-3" /></button>
              </div>
            ))}
            {files.length < 3 && (
              <label className="w-16 h-16 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                <Camera className="h-4 w-4 text-muted" /><input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
          <Button variant="danger" onClick={handleSubmit} loading={loading} className="flex-1"><Flag className="h-4 w-4" />Submit Report</Button>
        </div>
      </div>
    </Modal>
  );
}
