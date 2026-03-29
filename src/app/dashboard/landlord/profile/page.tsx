"use client";

import React, { useState } from "react";
import { User, Mail, Phone, Save, Upload, Shield, CheckCircle, AlertCircle, Video, FileText, Send } from "lucide-react";
import { doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { uploadVerificationDoc, uploadVerificationVideo, uploadOwnershipDoc } from "@/lib/firebase-storage";
import { submitVerification } from "@/lib/firebase-firestore";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

function ProfileContent() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [loading, setLoading] = useState(false);

  // Verification steps state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string>("");
  const [videoUploading, setVideoUploading] = useState(false);
  const [ownershipFile, setOwnershipFile] = useState<File | null>(null);
  const [ownershipPreview, setOwnershipPreview] = useState<string>("");
  const [ownershipUploading, setOwnershipUploading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Doc URLs from uploads
  const [idDocUrl, setIdDocUrl] = useState(user?.verificationDocs?.idDocumentUrl || "");
  const [videoUrl, setVideoUrl] = useState(user?.verificationDocs?.videoUrl || "");
  const [ownershipUrl, setOwnershipUrl] = useState(user?.verificationDocs?.ownershipDocUrl || "");

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try { await updateDoc(doc(db, "users", user.uid), { fullName, phone, updatedAt: Timestamp.now() }); toast.success("Profile updated!"); } catch { toast.error("Failed to update profile"); }
    setLoading(false);
  };

  // Step 1: Phone OTP
  const handleSendOTP = async () => {
    const phoneNum = phone || user?.phone || "";
    if (!phoneNum) { toast.error("Please add a phone number first"); return; }
    setOtpLoading(true);
    try {
      const res = await fetch("/api/twilio/send-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: phoneNum }) });
      const data = await res.json();
      if (data.success) { setOtpSent(true); toast.success("OTP sent to your phone"); } else { toast.error(data.message); }
    } catch { toast.error("Failed to send OTP"); }
    setOtpLoading(false);
  };

  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length < 4) { toast.error("Enter the OTP code"); return; }
    setOtpLoading(true);
    try {
      const res = await fetch("/api/twilio/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: phone || user?.phone, code: otpCode }) });
      const data = await res.json();
      if (data.success) {
        await updateDoc(doc(db, "users", user!.uid), { phoneVerified: true, verificationStatus: "phone_verified" });
        toast.success("Phone verified!");
      } else { toast.error(data.message); }
    } catch { toast.error("Failed to verify OTP"); }
    setOtpLoading(false);
  };

  // Step 2: Video upload
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) { toast.error("Video must be under 100MB"); return; }
    setVideoFile(file);
    setVideoPreview(URL.createObjectURL(file));
  };

  const handleVideoUpload = async () => {
    if (!videoFile || !user) return;
    setVideoUploading(true);
    try {
      const url = await uploadVerificationVideo(videoFile, user.uid);
      setVideoUrl(url);
      await updateDoc(doc(db, "users", user.uid), { "verificationDocs.videoUrl": url });
      toast.success("Video uploaded!");
    } catch { toast.error("Failed to upload video"); }
    setVideoUploading(false);
  };

  // Step 3: Ownership document
  const handleOwnershipSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error("File must be under 10MB"); return; }
    setOwnershipFile(file);
    if (file.type.startsWith("image/")) { setOwnershipPreview(URL.createObjectURL(file)); } else { setOwnershipPreview(""); }
  };

  const handleOwnershipUpload = async () => {
    if (!ownershipFile || !user) return;
    setOwnershipUploading(true);
    try {
      const url = await uploadOwnershipDoc(ownershipFile, user.uid);
      setOwnershipUrl(url);
      await updateDoc(doc(db, "users", user.uid), { "verificationDocs.ownershipDocUrl": url });
      toast.success("Ownership document uploaded!");
    } catch { toast.error("Failed to upload document"); }
    setOwnershipUploading(false);
  };

  // Step 4: ID document
  const handleIdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      const url = await uploadVerificationDoc(file, user.uid);
      setIdDocUrl(url);
      await updateDoc(doc(db, "users", user.uid), { "verificationDocs.idDocumentUrl": url });
      toast.success("ID document uploaded!");
    } catch { toast.error("Failed to upload ID"); }
  };

  // Submit all for review
  const handleSubmitForReview = async () => {
    if (!user || !idDocUrl || !videoUrl || !ownershipUrl) { toast.error("Please complete all verification steps"); return; }
    setSubmitLoading(true);
    try {
      await submitVerification({
        landlordId: user.uid,
        landlordName: user.fullName,
        landlordEmail: user.email,
        landlordPhone: user.phone,
        idDocumentUrl: idDocUrl,
        videoUrl: videoUrl,
        ownershipDocUrl: ownershipUrl,
      });
      toast.success("Verification submitted for review!");
    } catch { toast.error("Failed to submit verification"); }
    setSubmitLoading(false);
  };

  const verificationSteps = [
    { label: "Phone Verified", done: user?.phoneVerified, step: 1 },
    { label: "ID Document", done: !!idDocUrl, step: 2 },
    { label: "Verification Video", done: !!videoUrl, step: 3 },
    { label: "Ownership Document", done: !!ownershipUrl, step: 4 },
  ];

  const allStepsComplete = verificationSteps.every((s) => s.done);
  const canSubmit = allStepsComplete && user?.verificationStatus !== "pending_review" && user?.verificationStatus !== "verified";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="card">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-border">
          <Avatar name={user?.fullName} size="lg" />
          <div>
            <p className="font-semibold">{user?.fullName}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="info">Landlord</Badge>
              {user?.isVerified ? <Badge variant="success"><CheckCircle className="h-3 w-3 mr-1" />Verified</Badge> : <Badge variant="warning">Unverified</Badge>}
            </div>
          </div>
        </div>
        <div className="space-y-5">
          <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} icon={<User className="h-4 w-4" />} />
          <Input label="Email" value={user?.email || ""} icon={<Mail className="h-4 w-4" />} disabled />
          <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} icon={<Phone className="h-4 w-4" />} />
          <Button onClick={handleSave} loading={loading}><Save className="h-4 w-4" />Save Changes</Button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4"><Shield className="h-5 w-5 text-primary" /><h2 className="text-lg font-semibold">Identity Verification</h2></div>

        {user?.isVerified ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200"><CheckCircle className="h-6 w-6 text-emerald-600 shrink-0" /><div><p className="font-medium text-emerald-800 text-sm">Verified Account</p><p className="text-xs text-emerald-700">Your identity has been verified. You can list properties on RentConnect.</p></div></div>
        ) : user?.verificationStatus === "pending_review" ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 border border-blue-200"><AlertCircle className="h-6 w-6 text-blue-600 shrink-0" /><div><p className="font-medium text-blue-800 text-sm">Verification Under Review</p><p className="text-xs text-blue-700">Your documents are being reviewed by our team. This usually takes 24-48 hours.</p></div></div>
        ) : user?.verificationStatus === "rejected" ? (
          <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200">
            <div className="flex items-center gap-2 mb-1"><AlertCircle className="h-4 w-4 text-red-600" /><p className="font-medium text-red-800 text-sm">Verification Rejected</p></div>
            <p className="text-xs text-red-700">{user.rejectionReason || "Please resubmit with clearer documents."}</p>
          </div>
        ) : null}

        {!user?.isVerified && user?.verificationStatus !== "pending_review" && (
          <div className="space-y-6">
            {/* Progress Steps */}
            <div className="grid grid-cols-4 gap-2">
              {verificationSteps.map((step) => (
                <div key={step.step} className={cn("p-3 rounded-lg text-center border", step.done ? "bg-emerald-50 border-emerald-200" : "bg-surface border-border")}>
                  {step.done ? <CheckCircle className="h-5 w-5 text-emerald-600 mx-auto mb-1" /> : <div className="w-5 h-5 rounded-full border-2 border-muted-light mx-auto mb-1" />}
                  <p className="text-xs font-medium">{step.label}</p>
                </div>
              ))}
            </div>

            {/* Step 1: Phone Verification */}
            <div className="p-4 rounded-xl border border-border">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />Step 1: Verify Phone Number</h3>
              {user?.phoneVerified ? (
                <div className="flex items-center gap-2 text-emerald-700 text-sm"><CheckCircle className="h-4 w-4" />Phone verified</div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-muted">We&apos;ll send an OTP to {phone || user?.phone}</p>
                  {!otpSent ? (
                    <Button size="sm" onClick={handleSendOTP} loading={otpLoading}>Send OTP</Button>
                  ) : (
                    <div className="flex gap-2">
                      <input type="text" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} placeholder="Enter OTP" maxLength={6} className="flex-1 rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
                      <Button size="sm" onClick={handleVerifyOTP} loading={otpLoading}>Verify</Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 2: ID Document */}
            <div className="p-4 rounded-xl border border-border">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><Upload className="h-4 w-4 text-primary" />Step 2: Upload Government ID</h3>
              {idDocUrl ? (
                <div className="flex items-center gap-2 text-emerald-700 text-sm"><CheckCircle className="h-4 w-4" />ID document uploaded</div>
              ) : (
                <div>
                  <p className="text-xs text-muted mb-2">National ID, Passport, Voter&apos;s Card, or Driver&apos;s License (JPG, PNG, PDF, max 5MB)</p>
                  <label className="btn-secondary cursor-pointer inline-flex text-sm"><Upload className="h-3.5 w-3.5" />Upload ID<input type="file" accept="image/*,.pdf" onChange={handleIdUpload} className="hidden" /></label>
                </div>
              )}
            </div>

            {/* Step 3: Video Upload */}
            <div className="p-4 rounded-xl border border-border">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><Video className="h-4 w-4 text-primary" />Step 3: Verification Video</h3>
              {videoUrl ? (
                <div className="flex items-center gap-2 text-emerald-700 text-sm"><CheckCircle className="h-4 w-4" />Video uploaded</div>
              ) : (
                <div className="space-y-3">
                  <div className="text-xs text-muted space-y-1">
                    <p>Record a short video (max 60 seconds) where you:</p>
                    <ul className="list-disc ml-4 space-y-0.5">
                      <li>Show your face clearly</li>
                      <li>Hold up your government ID next to your face</li>
                      <li>Say your full name</li>
                    </ul>
                  </div>
                  <label className="btn-secondary cursor-pointer inline-flex text-sm"><Video className="h-3.5 w-3.5" />Select Video<input type="file" accept="video/*" onChange={handleVideoSelect} className="hidden" /></label>
                  {videoPreview && (
                    <div className="space-y-2">
                      <video src={videoPreview} controls className="w-full max-w-sm rounded-lg" />
                      <Button size="sm" onClick={handleVideoUpload} loading={videoUploading}>Upload Video</Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 4: Ownership Document */}
            <div className="p-4 rounded-xl border border-border">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><FileText className="h-4 w-4 text-primary" />Step 4: Proof of Ownership</h3>
              {ownershipUrl ? (
                <div className="flex items-center gap-2 text-emerald-700 text-sm"><CheckCircle className="h-4 w-4" />Ownership document uploaded</div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-muted">Upload Certificate of Occupancy (CofO), Deed of Assignment, or other legal ownership document (JPG, PNG, PDF, max 10MB)</p>
                  <label className="btn-secondary cursor-pointer inline-flex text-sm"><Upload className="h-3.5 w-3.5" />Select Document<input type="file" accept="image/*,.pdf" onChange={handleOwnershipSelect} className="hidden" /></label>
                  {ownershipPreview && (
                    <div className="space-y-2">
                      <img src={ownershipPreview} alt="Ownership preview" className="w-full max-w-xs rounded-lg" />
                      <Button size="sm" onClick={handleOwnershipUpload} loading={ownershipUploading}>Upload Document</Button>
                    </div>
                  )}
                  {ownershipFile && !ownershipPreview && (
                    <div className="space-y-2">
                      <p className="text-sm text-muted">{ownershipFile.name}</p>
                      <Button size="sm" onClick={handleOwnershipUpload} loading={ownershipUploading}>Upload Document</Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Submit for Review */}
            {canSubmit && (
              <Button onClick={handleSubmitForReview} loading={submitLoading} className="w-full" size="lg"><Send className="h-4 w-4" />Submit for Review</Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LandlordProfilePage() {
  return <DashboardLayout><div><h1 className="text-2xl font-bold mb-1">My Profile</h1><p className="text-muted mb-8">Manage your account and complete verification.</p><ProfileContent /></div></DashboardLayout>;
}
