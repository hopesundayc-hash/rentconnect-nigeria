

import React from "react";
import { Building2, Users, Shield, MapPin } from "lucide-react";

export default function Stats() {
  const stats = [
    { icon: Building2, value: "5,000+", label: "Verified Properties" },
    { icon: Users, value: "10,000+", label: "Happy Tenants" },
    { icon: Shield, value: "2,500+", label: "Verified Landlords" },
    { icon: MapPin, value: "36+", label: "States Covered" },
  ];

  return (
    <section className="section-padding gradient-hero">
      <div className="container-app">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Trusted by Thousands
          </h2>
          <p className="text-gray-300 max-w-xl mx-auto">
            Join the largest community of verified landlords and tenants in
            Nigeria.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20"
            >
              <stat.icon className="h-8 w-8 text-accent mx-auto mb-3" />
              <p className="text-3xl sm:text-4xl font-bold text-white mb-1">
                {stat.value}
              </p>
              <p className="text-sm text-gray-300">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
