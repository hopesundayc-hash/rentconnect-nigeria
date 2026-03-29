

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Shield, MessageSquare } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80"
          alt="Luxury Nigerian Home"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-secondary/70 via-secondary/50 to-secondary/20" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
            <Shield className="h-4 w-4 text-primary-light" />
            <span className="text-sm font-medium text-white">
              No Agents. No Scams. Verified Landlords Only.
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
            Find Verified Houses{" "}
            <span className="text-accent">Without Agents or Scams</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-200 mb-8 leading-relaxed max-w-2xl">
            RentConnect Nigeria eliminates agents completely. Browse verified
            properties, chat directly with landlords, and book inspections
            without paying any agent fees.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <Link
              href="/properties"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-accent text-white font-semibold text-base hover:bg-accent-dark shadow-lg hover:shadow-xl transition-all"
            >
              <Search className="h-5 w-5" />
              Browse Properties
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/30 text-white font-semibold text-base hover:bg-white/20 transition-all"
            >
              List Your Property
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 max-w-lg">
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-accent">5,000+</p>
              <p className="text-sm text-gray-300">Properties</p>
            </div>
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-accent">2,500+</p>
              <p className="text-sm text-gray-300">Landlords</p>
            </div>
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-accent">10,000+</p>
              <p className="text-sm text-gray-300">Tenants</p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
