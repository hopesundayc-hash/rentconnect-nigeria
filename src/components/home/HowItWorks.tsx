

import React from "react";
import { Shield, Search, MessageSquare, CreditCard } from "lucide-react";

export default function HowItWorks() {
  const steps = [
    {
      icon: Search,
      title: "Search Properties",
      description:
        "Browse thousands of verified properties across Nigeria. Filter by location, price, bedrooms, and more.",
      step: "01",
    },
    {
      icon: Shield,
      title: "Verified Landlords",
      description:
        "Every landlord on our platform is verified with government ID. No agents, no middlemen, no scams.",
      step: "02",
    },
    {
      icon: MessageSquare,
      title: "Chat Directly",
      description:
        "Connect with landlords directly through our secure messaging system. Ask questions, negotiate terms.",
      step: "03",
    },
    {
      icon: CreditCard,
      title: "Book Inspection",
      description:
        "Schedule a property inspection at your convenience. Pay securely online with Paystack.",
      step: "04",
    },
  ];

  return (
    <section className="section-padding bg-white">
      <div className="container-app">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            How It <span className="text-primary">Works</span>
          </h2>
          <p className="text-muted max-w-2xl mx-auto">
            Finding your next home has never been easier. No agent fees, no
            hidden charges, no stress.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative p-6 rounded-2xl bg-surface border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                {step.step}
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <step.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
              <p className="text-sm text-muted leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
