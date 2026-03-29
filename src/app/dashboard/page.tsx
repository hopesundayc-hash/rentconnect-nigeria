"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Loader from "@/components/ui/Loader";

function DashboardRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.role === "admin") {
        router.push("/dashboard/admin");
      } else if (user.role === "landlord") {
        router.push("/dashboard/landlord");
      } else {
        router.push("/dashboard/tenant");
      }
    }
  }, [user, loading, router]);

  return <Loader size="lg" text="Redirecting..." className="min-h-screen" />;
}

export default function DashboardPage() {
  return (
    <AuthProvider>
      <DashboardRedirect />
    </AuthProvider>
  );
}
