import React from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import HowItWorks from "@/components/home/HowItWorks";
import FeaturedProperties from "@/components/home/FeaturedProperties";
import Stats from "@/components/home/Stats";
import Testimonials from "@/components/home/Testimonials";
import CTABanner from "@/components/home/CTABanner";

export default function HomePage() {
  return (
    <AuthProvider>
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <HowItWorks />
        <FeaturedProperties />
        <Stats />
        <Testimonials />
        <CTABanner />
      </main>
      <Footer />
    </AuthProvider>
  );
}
