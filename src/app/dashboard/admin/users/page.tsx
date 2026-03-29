"use client";

import React, { useEffect, useState } from "react";
import { Users, Shield, Ban, CheckCircle, Search } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getAllUsers, suspendUser } from "@/lib/firebase-firestore";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import type { User } from "@/types";

function UsersContent() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "tenant" | "landlord">("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    async function fetchData() {
      try { setUsers(await getAllUsers()); } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchData();
  }, [user]);

  const handleSuspend = async (userId: string, suspend: boolean) => {
    setActionLoading(userId);
    try {
      await suspendUser(userId, suspend);
      setUsers((prev) => prev.map((u) => u.uid === userId ? { ...u, isSuspended: suspend } : u));
      toast.success(suspend ? "User suspended" : "User unsuspended");
    } catch { toast.error("Failed to update user"); }
    setActionLoading(null);
  };

  if (user?.role !== "admin") return <div className="py-20 text-center"><h2 className="text-xl font-semibold">Access Denied</h2></div>;
  if (loading) return <Loader size="lg" text="Loading users..." className="py-20" />;

  let filtered = users;
  if (roleFilter !== "all") filtered = filtered.filter((u) => u.role === roleFilter);
  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter((u) => u.fullName.toLowerCase().includes(s) || u.email.toLowerCase().includes(s) || u.phone.includes(s));
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold mb-1">User Management</h1>
      <p className="text-muted mb-6">{users.length} total users</p>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" /><input type="text" placeholder="Search by name, email, or phone..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-border bg-white pl-10 pr-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></div>
        <div className="flex gap-2">
          {(["all", "tenant", "landlord"] as const).map((f) => (
            <button key={f} onClick={() => setRoleFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${roleFilter === f ? "bg-primary text-white" : "bg-surface-dark text-muted hover:text-foreground"}`}>{f}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No users found" description="No users match your search criteria." />
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => (
            <div key={u.uid} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">{u.fullName?.charAt(0).toUpperCase()}</div>
                <div>
                  <div className="flex items-center gap-2"><p className="font-semibold text-sm">{u.fullName}</p>
                    {u.role === "landlord" && u.isVerified && <Badge variant="success"><Shield className="h-3 w-3 mr-0.5" />Verified</Badge>}
                    {u.isSuspended && <Badge variant="error">Suspended</Badge>}
                  </div>
                  <p className="text-xs text-muted">{u.email} &middot; {u.phone}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="neutral" className="capitalize">{u.role}</Badge>
                    {u.role === "landlord" && !u.isVerified && <span className="text-xs text-muted">({u.verificationStatus || "none"})</span>}
                  </div>
                </div>
              </div>
              {u.role !== "admin" && (
                <div className="flex gap-2">
                  {u.isSuspended ? (
                    <Button size="sm" variant="secondary" onClick={() => handleSuspend(u.uid, false)} loading={actionLoading === u.uid}><CheckCircle className="h-3.5 w-3.5" />Unsuspend</Button>
                  ) : (
                    <Button size="sm" variant="danger" onClick={() => handleSuspend(u.uid, true)} loading={actionLoading === u.uid}><Ban className="h-3.5 w-3.5" />Suspend</Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return <DashboardLayout><UsersContent /></DashboardLayout>;
}
