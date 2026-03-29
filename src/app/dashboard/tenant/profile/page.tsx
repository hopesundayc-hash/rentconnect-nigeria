"use client";

import React, { useState } from "react";
import { User, Mail, Phone, Save } from "lucide-react";
import { doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import toast from "react-hot-toast";

function ProfileContent() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try { await updateDoc(doc(db, "users", user.uid), { fullName, phone, updatedAt: Timestamp.now() }); toast.success("Profile updated!"); } catch { toast.error("Failed to update profile"); }
    setLoading(false);
  };

  return (
    <div className="max-w-lg">
      <div className="card">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-border">
          <Avatar name={user?.fullName} size="lg" /><div><p className="font-semibold">{user?.fullName}</p><p className="text-sm text-muted capitalize">{user?.role}</p></div>
        </div>
        <div className="space-y-5">
          <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} icon={<User className="h-4 w-4" />} />
          <Input label="Email" value={user?.email || ""} icon={<Mail className="h-4 w-4" />} disabled />
          <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} icon={<Phone className="h-4 w-4" />} />
          <Button onClick={handleSave} loading={loading}><Save className="h-4 w-4" />Save Changes</Button>
        </div>
      </div>
    </div>
  );
}

export default function TenantProfilePage() {
  return <DashboardLayout><div><h1 className="text-2xl font-bold mb-1">My Profile</h1><p className="text-muted mb-8">Manage your account details.</p><ProfileContent /></div></DashboardLayout>;
}
