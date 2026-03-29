"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Building2, Shield, Flag, CheckCircle, Clock } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getAdminStats, getPendingVerifications, getReports } from "@/lib/firebase-firestore";
import Loader from "@/components/ui/Loader";
import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import type { VerificationSubmission, Report } from "@/types";

function AdminContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalUsers: 0, totalLandlords: 0, totalTenants: 0, totalProperties: 0, pendingVerifications: 0, pendingReports: 0 });
  const [recentVerifications, setRecentVerifications] = useState<VerificationSubmission[]>([]);
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    async function fetchData() {
      try {
        const [s, v, r] = await Promise.all([getAdminStats(), getPendingVerifications(), getReports("pending")]);
        setStats(s);
        setRecentVerifications(v.slice(0, 5));
        setRecentReports(r.slice(0, 5));
      } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchData();
  }, [user]);

  if (user?.role !== "admin") {
    return <div className="py-20 text-center"><h2 className="text-xl font-semibold">Access Denied</h2><p className="text-muted mt-2">Admin access required.</p></div>;
  }

  if (loading) return <Loader size="lg" text="Loading admin dashboard..." className="py-20" />;

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "bg-blue-50 text-blue-600" },
    { label: "Landlords", value: stats.totalLandlords, icon: Building2, color: "bg-emerald-50 text-emerald-600" },
    { label: "Tenants", value: stats.totalTenants, icon: Users, color: "bg-purple-50 text-purple-600" },
    { label: "Properties", value: stats.totalProperties, icon: Building2, color: "bg-amber-50 text-amber-600" },
    { label: "Pending Verifications", value: stats.pendingVerifications, icon: Shield, color: "bg-red-50 text-red-600", href: "/dashboard/admin/verifications" },
    { label: "Pending Reports", value: stats.pendingReports, icon: Flag, color: "bg-orange-50 text-orange-600", href: "/dashboard/admin/reports" },
  ];

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold mb-8">Admin Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className={`card ${stat.href ? "hover:shadow-md cursor-pointer" : ""}`}>
            <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}><stat.icon className="h-5 w-5" /></div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted">{stat.label}</p>
            {stat.href && <Link href={stat.href} className="text-xs text-primary font-medium mt-2 inline-block hover:underline">View All &rarr;</Link>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Pending Verifications</h2>
            <Link href="/dashboard/admin/verifications" className="text-sm text-primary font-medium hover:underline">View All</Link>
          </div>
          {recentVerifications.length === 0 ? (
            <p className="text-sm text-muted py-6 text-center">No pending verifications.</p>
          ) : (
            <div className="space-y-3">
              {recentVerifications.map((v) => (
                <Link key={v.id} href={`/dashboard/admin/verifications/${v.id}`} className="flex items-center justify-between p-3 rounded-lg bg-surface hover:bg-surface-dark transition-colors">
                  <div><p className="font-medium text-sm">{v.landlordName}</p><p className="text-xs text-muted">{v.landlordEmail}</p></div>
                  <Badge variant="warning">Pending</Badge>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Pending Reports</h2>
            <Link href="/dashboard/admin/reports" className="text-sm text-primary font-medium hover:underline">View All</Link>
          </div>
          {recentReports.length === 0 ? (
            <p className="text-sm text-muted py-6 text-center">No pending reports.</p>
          ) : (
            <div className="space-y-3">
              {recentReports.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-lg bg-surface">
                  <div><p className="font-medium text-sm">{r.targetName}</p><p className="text-xs text-muted capitalize">{r.reason.replace(/_/g, " ")}</p></div>
                  <Badge variant="error">Pending</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return <DashboardLayout><AdminContent /></DashboardLayout>;
}
