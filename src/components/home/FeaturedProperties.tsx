"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Bed, Bath, Eye, ArrowRight } from "lucide-react";
import { collection, query, where, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { formatCurrency, getPropertyTypeLabel } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import type { Property } from "@/types";
import { getFeaturedSeedProperties } from "@/data/seed-properties";

export default function FeaturedProperties() {
  const [properties, setProperties] = useState<Property[]>(getFeaturedSeedProperties());
  

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const q = query(
          collection(db, "properties"),
          where("isAvailable", "==", true),
          orderBy("createdAt", "desc"),
          limit(6)
        );
        const snapshot = await getDocs(q);
        const props = snapshot.docs.map((doc) => doc.data() as Property);
        if (props.length > 0) setProperties(props);
      } catch {}
    }
    fetchFeatured();
  }, []);

  return (
    <section className="section-padding bg-surface">
      <div className="container-app">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Featured <span className="text-primary">Properties</span>
            </h2>
            <p className="text-muted max-w-xl">
              Explore our latest verified listings from trusted landlords across
              Nigeria.
            </p>
          </div>
          <Link
            href="/properties"
            className="hidden sm:inline-flex items-center gap-1 text-primary font-semibold hover:gap-2 transition-all"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {properties.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted text-lg mb-4">
              No properties listed yet. Be the first landlord to list!
            </p>
            <Link href="/register" className="btn-primary">
              Register as Landlord
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <Link
                key={property.id}
                href={`/properties/${property.id}`}
                className="group rounded-2xl bg-white border border-border overflow-hidden hover:shadow-xl hover:border-primary/30 transition-all duration-300"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={property.coverImage || property.images?.[0] || "/placeholder-property.jpg"}
                    alt={property.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="success">
                      {getPropertyTypeLabel(property.propertyType)}
                    </Badge>
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-lg bg-black/50 text-white text-xs">
                    <Eye className="h-3 w-3" />
                    {property.views}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors truncate">
                    {property.title}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-muted mb-3">
                    <MapPin className="h-3.5 w-3.5" />
                    {property.city}, {property.state}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted mb-4">
                    <span className="flex items-center gap-1">
                      <Bed className="h-3.5 w-3.5" />
                      {property.bedrooms} bed
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="h-3.5 w-3.5" />
                      {property.bathrooms} bath
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xl font-bold text-primary">
                      {formatCurrency(property.price)}
                      <span className="text-sm font-normal text-muted">
                        /{property.priceType === "yearly" ? "yr" : "mo"}
                      </span>
                    </p>
                    <span className="text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      View Details &rarr;
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="sm:hidden mt-8 text-center">
          <Link href="/properties" className="btn-primary">
            View All Properties
          </Link>
        </div>
      </div>
    </section>
  );
}
