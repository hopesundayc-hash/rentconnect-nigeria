"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, User, Phone, UserPlus, Building2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import type { UserRole } from "@/types";

function RegisterContent() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "tenant" as UserRole,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await signUp(
        formData.email,
        formData.password,
        formData.fullName,
        formData.phone,
        formData.role
      );
      toast.success(
        formData.role === "landlord"
          ? "Account created! Please verify your identity to start listing."
          : "Account created! Welcome to RentConnect."
      );
      router.push(
        formData.role === "landlord"
          ? "/dashboard/landlord"
          : "/dashboard/tenant"
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.";
      toast.error(message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Create Account</h1>
            <p className="text-muted">
              Join RentConnect Nigeria today
            </p>
          </div>

          <div className="card">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  I am a...
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, role: "tenant" })
                    }
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                      formData.role === "tenant"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-muted-light"
                    )}
                  >
                    <User
                      className={cn(
                        "h-6 w-6",
                        formData.role === "tenant"
                          ? "text-primary"
                          : "text-muted"
                      )}
                    />
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        formData.role === "tenant"
                          ? "text-primary"
                          : "text-muted"
                      )}
                    >
                      Tenant
                    </span>
                    <span className="text-xs text-muted">
                      Looking for a home
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, role: "landlord" })
                    }
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                      formData.role === "landlord"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-muted-light"
                    )}
                  >
                    <Building2
                      className={cn(
                        "h-6 w-6",
                        formData.role === "landlord"
                          ? "text-primary"
                          : "text-muted"
                      )}
                    />
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        formData.role === "landlord"
                          ? "text-primary"
                          : "text-muted"
                      )}
                    >
                      Landlord
                    </span>
                    <span className="text-xs text-muted">
                      I own property
                    </span>
                  </button>
                </div>
              </div>

              <Input
                label="Full Name"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                icon={<User className="h-4 w-4" />}
                required
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                icon={<Mail className="h-4 w-4" />}
                required
              />

              <Input
                label="Phone Number"
                type="tel"
                placeholder="+234 800 000 0000"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                icon={<Phone className="h-4 w-4" />}
                required
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  icon={<Lock className="h-4 w-4" />}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-muted hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              <Input
                label="Confirm Password"
                type="password"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                icon={<Lock className="h-4 w-4" />}
                required
              />

              {formData.role === "landlord" && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <p className="text-xs text-amber-700">
                    As a landlord, you&apos;ll need to verify your identity
                    (government ID) before you can list properties. This helps
                    build trust with tenants.
                  </p>
                </div>
              )}

              <Button type="submit" loading={loading} className="w-full" size="lg">
                <UserPlus className="h-4 w-4" />
                Create Account
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-primary font-semibold hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthProvider>
      <RegisterContent />
    </AuthProvider>
  );
}
