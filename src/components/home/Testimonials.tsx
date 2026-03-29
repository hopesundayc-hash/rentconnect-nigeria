

import React from "react";
import { Star, Quote } from "lucide-react";

export default function Testimonials() {
  const testimonials = [
    {
      name: "Chioma Okafor",
      role: "Tenant, Lagos",
      text: "I was tired of paying agent fees for every inspection. RentConnect connected me directly with my landlord. Found my 2-bedroom in Lekki within a week!",
      rating: 5,
    },
    {
      name: "Ahmed Bello",
      role: "Landlord, Abuja",
      text: "As a landlord, I was frustrated with agents overcharging my tenants. Now I manage everything directly. The verification system builds real trust.",
      rating: 5,
    },
    {
      name: "Funke Adeyemi",
      role: "Tenant, Ibadan",
      text: "The chat feature is amazing. I asked all my questions before even visiting. The landlord was so responsive. Best rental experience ever.",
      rating: 5,
    },
  ];

  return (
    <section className="section-padding bg-white">
      <div className="container-app">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            What Our <span className="text-primary">Users Say</span>
          </h2>
          <p className="text-muted max-w-xl mx-auto">
            Real stories from real tenants and landlords who trust RentConnect.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-surface border border-border hover:shadow-lg transition-shadow"
            >
              <Quote className="h-8 w-8 text-primary/20 mb-4" />
              <p className="text-sm text-foreground leading-relaxed mb-6">
                &ldquo;{testimonial.text}&rdquo;
              </p>
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-accent text-accent"
                  />
                ))}
              </div>
              <div>
                <p className="font-semibold text-sm">{testimonial.name}</p>
                <p className="text-xs text-muted">{testimonial.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
