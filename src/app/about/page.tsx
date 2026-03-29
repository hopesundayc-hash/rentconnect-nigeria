import React from "react";
import Link from "next/link";
import { Shield, Users, Building2, MessageSquare, CreditCard, MapPin } from "lucide-react";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function AboutPage() {
  const features = [
    {
      icon: Shield,
      title: "Verified Landlords Only",
      description:
        "Every landlord on our platform must submit a government-issued ID for verification before listing. This eliminates fake listings and builds trust.",
    },
    {
      icon: Users,
      title: "No Agents, Ever",
      description:
        "We connect tenants directly with property owners. No middlemen, no agent fees, no inflated prices. Just transparent, honest transactions.",
    },
    {
      icon: MessageSquare,
      title: "Direct Communication",
      description:
        "Chat with landlords directly through our secure messaging system. Ask questions, negotiate, and build relationships before committing.",
    },
    {
      icon: CreditCard,
      title: "Secure Payments",
      description:
        "Pay for inspections and services securely through Paystack. No cash transactions with strangers, full payment protection.",
    },
    {
      icon: MapPin,
      title: "Nationwide Coverage",
      description:
        "From Lagos to Abuja, Port Harcourt to Kano. We cover all 36 states and FCT, connecting Nigerians with homes across the country.",
    },
    {
      icon: Building2,
      title: "All Property Types",
      description:
        "Whether you need a self-contain, flat, duplex, or commercial space, RentConnect has verified listings for every need and budget.",
    },
  ];

  return (
    <AuthProvider>
      <Navbar />
      <main className="flex-1">
        <section className="gradient-hero py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
                About RentConnect Nigeria
              </h1>
              <p className="text-xl text-gray-200 leading-relaxed">
                We&apos;re on a mission to eliminate agent scams in
                Nigeria&apos;s rental market by connecting tenants directly with
                verified landlords. No agents. No hidden fees. No stress.
              </p>
            </div>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="container-app">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Why We Built RentConnect
              </h2>
              <div className="space-y-4 text-muted leading-relaxed">
                <p>
                  Every year, thousands of Nigerians fall victim to rental scams.
                  Fake listings, fraudulent agents, multiple inspection fees for
                  properties that don&apos;t exist &mdash; these are problems that
                  plague our housing market.
                </p>
                <p>
                  RentConnect was born from a simple idea: what if tenants could
                  connect directly with property owners? What if every landlord
                  was verified? What if the entire process was transparent and
                  secure?
                </p>
                <p>
                  That&apos;s exactly what we built. A platform where verified
                  landlords list their properties, and tenants can browse, chat,
                  and book inspections without paying any agent fees.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="p-6 rounded-2xl bg-surface border border-border hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-padding bg-surface">
          <div className="container-app text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              Ready to Get Started?
            </h2>
            <p className="text-muted max-w-xl mx-auto mb-8">
              Join thousands of Nigerians who have found their perfect home
              without paying agent fees.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/properties"
                className="btn-primary"
              >
                Browse Properties
              </Link>
              <Link
                href="/register"
                className="btn-outline"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </AuthProvider>
  );
}
