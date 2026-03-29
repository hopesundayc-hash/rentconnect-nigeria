

import React from "react";
import Link from "next/link";
import { ArrowRight, Home, Building2 } from "lucide-react";

export default function CTABanner() {
  return (
    <section className="section-padding bg-surface">
      <div className="container-app">
        <div className="relative overflow-hidden rounded-3xl gradient-hero p-8 sm:p-12 lg:p-16">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          <div className="relative max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to Find Your Perfect Home?
            </h2>
            <p className="text-lg text-gray-200 mb-8 leading-relaxed">
              Join thousands of Nigerians who have ditched agents for good.
              Browse verified properties, connect with real landlords, and rent
              with confidence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/properties"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-accent text-white font-semibold hover:bg-accent-dark shadow-lg hover:shadow-xl transition-all"
              >
                <Home className="h-5 w-5" />
                Find a Home
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/30 text-white font-semibold hover:bg-white/20 transition-all"
              >
                <Building2 className="h-5 w-5" />
                List Your Property
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
