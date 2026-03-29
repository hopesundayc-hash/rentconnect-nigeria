"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, CalendarCheck, MessageSquare, Eye, PlusCircle } from "lucide-react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import type { Property, Inspection } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

function DashboardContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ properties: 0, totalViews: 0, inspections: 0, pendingInspections: 0, chats: 0 });
  const [recentInspections, setRecentInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function fetchStats() {
      try {
        const propsQ = query(collection(db, "properties"), where("landlordId", "==", user!.uid));
        const propsSnap = await getDocs(propsQ);
        const properties = propsSnap.docs.map((d) => d.data() as Property);
        const totalViews = properties.reduce((sum, p) => sum + (p.views || 0), 0);

        const inspQ = query(collection(db, "inspections"), where("landlordId", "==", user!.uid));
        const inspSnap = await getDocs(inspQ);
        const inspections = inspSnap.docs.map((d) => d.data() as Inspection);

        const chatsQ = query(collection(db, "chats"), where("participants", "array-contains", user!.uid));
        const chatsSnap = await getDocs(chatsQ);

        setStats({ properties: properties.length, totalViews, inspections: inspections.length, pendingInspections: inspections.filter((i) => i.status === "pending").length, chats: chatsSnap.size });
        setRecentInspections(inspections.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds).slice(0, 5));
      } catch (err) { console.error("Error:", err); }
      setLoading(false);
    }
    fetchStats();
  }, [user]);

  const statCards = [
    { label: "Properties", value: stats.properties, icon: Building2, color: "bg-blue-50 text-blue-600", href: "/dashboard/landlord/properties" },
    { label: "Total Views", value: stats.totalViews, icon: Eye, color: "bg-purple-50 text-purple-600", href: "/dashboard/landlord/properties" },
    { label: "Inspections", value: stats.inspections, icon: CalendarCheck, color: "bg-emerald-50 text-emerald-600", href: "/dashboard/landlord/inspections" },
    { label: "Messages", value: stats.chats, icon: MessageSquare, color: "bg-amber-50 text-amber-600", href: "/dashboard/landlord/chats" },
  ];

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold mb-1">Landlord Dashboard</h1>
          <p className="text-muted">Welcome back, {user?.fullName}</p>
        </div>
        <Link href="/dashboard/landlord/properties/new" className="btn-primary">
          <PlusCircle className="h-4 w-4" /> Add Property
        </Link>
      </div>

      {user?.role === "landlord" && !user.isVerified && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0"><span className="text-amber-600 text-sm">!</span></div>
          <div>
            <p className="font-medium text-amber-800 text-sm">Verification Pending</p>
            <p className="text-xs text-amber-700 mt-1">Please upload your government-issued ID to get verified. Only verified landlords can list properties.</p>
            <Link href="/dashboard/landlord/profile" className="text-xs text-amber-900 font-semibold mt-2 inline-block hover:underline">Upload Documents &rarr;</Link>
          </div>
        </div>
      )}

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
          <Link href="/dashboard/landlord/inspections" className="text-sm text-primary font-medium hover:underline">View All</Link>
        </div>
        {recentInspections.length === 0 ? (
          <p className="text-sm text-muted py-8 text-center">No inspection requests yet. List your properties to start receiving requests.</p>
        ) : (
          <div className="space-y-3">
            {recentInspections.map((inspection) => (
              <div key={inspection.id} className="flex items-center justify-between p-3 rounded-lg bg-surface">
                <div>
                  <p className="font-medium text-sm">{inspection.tenantName}</p>
                  <p className="text-xs text-muted">{inspection.propertyTitle}</p>
                </div>
                <span className={`badge-${inspection.status === "pending" ? "warning" : inspection.status === "confirmed" ? "success" : inspection.status === "cancelled" ? "error" : "neutral"}`}>{inspection.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LandlordDashboard() {
  return <DashboardLayout><DashboardContent /></DashboardLayout>;
}
