"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  MessageSquare,
  User,
  Menu,
  X,
  ChevronRight,
  PlusCircle,
  AlertCircle,
  Shield,
  Flag,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const isAdmin = user.role === "admin";
  const isLandlord = user.role === "landlord";
  const basePath = isAdmin
    ? "/dashboard/admin"
    : isLandlord
    ? "/dashboard/landlord"
    : "/dashboard/tenant";

  const navItems = isAdmin
    ? [
        { href: basePath, label: "Dashboard", icon: LayoutDashboard },
        { href: `${basePath}/verifications`, label: "Verifications", icon: Shield },
        { href: `${basePath}/reports`, label: "Reports", icon: Flag },
        { href: `${basePath}/users`, label: "Users", icon: Users },
      ]
    : isLandlord
    ? [
        { href: basePath, label: "Dashboard", icon: LayoutDashboard },
        { href: `${basePath}/properties`, label: "My Properties", icon: Building2 },
        { href: `${basePath}/properties/new`, label: "Add Property", icon: PlusCircle },
        { href: `${basePath}/inspections`, label: "Inspections", icon: CalendarCheck },
        { href: `${basePath}/chats`, label: "Messages", icon: MessageSquare },
        { href: `${basePath}/profile`, label: "Profile", icon: User },
      ]
    : [
        { href: basePath, label: "Dashboard", icon: LayoutDashboard },
        { href: `${basePath}/inspections`, label: "My Inspections", icon: CalendarCheck },
        { href: `${basePath}/chats`, label: "Messages", icon: MessageSquare },
        { href: `${basePath}/profile`, label: "Profile", icon: User },
      ];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <Avatar name={user.fullName} size="lg" />
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{user.fullName}</p>
            <p className="text-xs text-muted capitalize">{user.role}</p>
          </div>
        </div>
        {isLandlord && !user.isVerified && (
          <div className="mt-3 flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-700">
              {user.verificationStatus === "rejected"
                ? "Verification rejected. Please try again."
                : user.verificationStatus === "pending_review"
                ? "Verification under review."
                : "Complete verification to start listing."}
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== basePath && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted hover:text-foreground hover:bg-surface-dark"
              )}
            >
              <item.icon className="h-4.5 w-4.5" />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="h-4 w-4" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-error hover:bg-red-50 transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        className="lg:hidden fixed top-20 left-4 z-30 p-2 rounded-lg bg-white shadow-md border border-border"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <Menu className="h-5 w-5" />
        )}
      </button>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-20"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed lg:sticky top-0 lg:top-16 left-0 z-20 lg:z-0 h-screen lg:h-[calc(100vh-4rem)] w-64 bg-white border-r border-border transform transition-transform duration-300 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 lg:hidden" />
        {sidebarContent}
      </aside>
    </>
  );
}
