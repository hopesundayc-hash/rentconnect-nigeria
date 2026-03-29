"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, CalendarCheck, MessageSquare } from "lucide-react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import type { Inspection } from "@/types";
import { formatDate } from "@/lib/utils";

function TenantDashContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ inspections: 0, confirmed: 0, pending: 0, chats: 0 });
  const [recentInspections, setRecentInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function fetchStats() {
      try {
        const inspQ = query(collection(db, "inspections"), where("tenantId", "==", user!.uid));
        const inspSnap = await getDocs(inspQ);
        const inspections = inspSnap.docs.map((d) => d.data() as Inspection);
        const chatsQ = query(collection(db, "chats"), where("participants", "array-contains", user!.uid));
        const chatsSnap = await getDocs(chatsQ);
        setStats({ inspections: inspections.length, confirmed: inspections.filter((i) => i.status === "confirmed").length, pending: inspections.filter((i) => i.status === "pending").length, chats: chatsSnap.size });
        setRecentInspections(inspections.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds).slice(0, 5));
      } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchStats();
  }, [user]);

  const statCards = [
    { label: "Total Inspections", value: stats.inspections, icon: CalendarCheck, color: "bg-emerald-50 text-emerald-600", href: "/dashboard/tenant/inspections" },
    { label: "Confirmed", value: stats.confirmed, icon: CalendarCheck, color: "bg-blue-50 text-blue-600", href: "/dashboard/tenant/inspections" },
    { label: "Pending", value: stats.pending, icon: CalendarCheck, color: "bg-amber-50 text-amber-600", href: "/dashboard/tenant/inspections" },
    { label: "Active Chats", value: stats.chats, icon: MessageSquare, color: "bg-purple-50 text-purple-600", href: "/dashboard/tenant/chats" },
  ];

  return (
    <div className="max-w-6xl">
      <div className="mb-8"><h1 className="text-2xl font-bold mb-1">Tenant Dashboard</h1><p className="text-muted">Welcome back, {user?.fullName}</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <Link key={stat.label} href={stat.href} className="card hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}><stat.icon className="h-5 w-5" /></div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted">{stat.label}</p>
          </Link>
        ))}
      </div>
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Inspections</h2>
          <Link href="/dashboard/tenant/inspections" className="text-sm text-primary font-medium hover:underline">View All</Link>
        </div>
        {recentInspections.length === 0 ? (
          <div className="text-center py-8"><Building2 className="h-8 w-8 text-muted mx-auto mb-2" /><p className="text-sm text-muted mb-3">No inspections booked yet.</p><Link href="/properties" className="text-sm text-primary font-medium hover:underline">Browse Properties &rarr;</Link></div>
        ) : (
          <div className="space-y-3">
            {recentInspections.map((inspection) => (
              <div key={inspection.id} className="flex items-center justify-between p-3 rounded-lg bg-surface">
                <div><p className="font-medium text-sm">{inspection.propertyTitle}</p><p className="text-xs text-muted">{formatDate(inspection.scheduledDate)} at {inspection.scheduledTime}</p></div>
                <span className={`badge-${inspection.status === "pending" ? "warning" : inspection.status === "confirmed" ? "success" : inspection.status === "cancelled" ? "error" : "neutral"}`}>{inspection.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TenantDashboardPage() {
  return <DashboardLayout><TenantDashContent /></DashboardLayout>;
}
