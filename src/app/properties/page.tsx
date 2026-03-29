"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  MapPin,
  Bed,
  Bath,
  Eye,
  Filter,
  X,
  SlidersHorizontal,
  Shield,
  AlertTriangle,
} from "lucide-react";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SearchBar from "@/components/ui/SearchBar";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import {
  formatCurrency,
  getPropertyTypeLabel,
  cn,
} from "@/lib/utils";
import {
  nigerianStates,
  propertyTypes,
} from "@/data/nigerian-states";
import type { Property, PropertyType, PriceType } from "@/types";
import { getSeedProperties, getSeedPropertiesByState } from "@/data/seed-properties";

function PropertiesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [state, setState] = useState(searchParams.get("state") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [propertyType, setPropertyType] = useState<PropertyType | "">(
    (searchParams.get("type") as PropertyType) || ""
  );
  const [priceType, setPriceType] = useState<PriceType | "">(
    (searchParams.get("priceType") as PriceType) || ""
  );
  const [minPrice, setMinPrice] = useState(
    searchParams.get("minPrice") || ""
  );
  const [maxPrice, setMaxPrice] = useState(
    searchParams.get("maxPrice") || ""
  );
  const [bedrooms, setBedrooms] = useState(
    searchParams.get("bedrooms") || ""
  );

  const [cities, setCities] = useState<string[]>([]);

  useEffect(() => {
    if (state) {
      const stateData = nigerianStates.find(
        (s) => s.name.toLowerCase() === state.toLowerCase()
      );
      setCities(stateData?.cities || []);
    } else {
      setCities([]);
    }
  }, [state]);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const constraints: ReturnType<typeof where | typeof orderBy>[] = [];
      constraints.push(where("isAvailable", "==", true));

      if (state) constraints.push(where("state", "==", state));
      if (city) constraints.push(where("city", "==", city));
      if (propertyType)
        constraints.push(where("propertyType", "==", propertyType));
      if (priceType) constraints.push(where("priceType", "==", priceType));
      if (bedrooms) constraints.push(where("bedrooms", "==", parseInt(bedrooms)));

      constraints.push(orderBy("createdAt", "desc"));

      const q = query(collection(db, "properties"), ...constraints);
      const snapshot = await getDocs(q);
      let results = snapshot.docs.map((doc) => doc.data() as Property);

      if (minPrice) {
        results = results.filter((p) => p.price >= parseInt(minPrice));
      }
      if (maxPrice) {
        results = results.filter((p) => p.price <= parseInt(maxPrice));
      }
      if (search) {
        const searchLower = search.toLowerCase();
        results = results.filter(
          (p) =>
            p.title.toLowerCase().includes(searchLower) ||
            p.city.toLowerCase().includes(searchLower) ||
            p.state.toLowerCase().includes(searchLower) ||
            p.address.toLowerCase().includes(searchLower)
        );
      }

      if (results.length > 0) { setProperties(results); } else if (state) { setProperties(getSeedPropertiesByState(state)); } else { setProperties(getSeedProperties()); }
    } catch (err) {
      console.error("Error fetching properties:", err);
    }
    setLoading(false);
  }, [state, city, propertyType, priceType, bedrooms, minPrice, maxPrice, search]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const activeFilterCount = [
    state,
    city,
    propertyType,
    priceType,
    minPrice,
    maxPrice,
    bedrooms,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setState("");
    setCity("");
    setPropertyType("");
    setPriceType("");
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
    setSearch("");
  };

  const stateOptions = [
    { value: "", label: "All States" },
    ...nigerianStates.map((s) => ({ value: s.name, label: s.name })),
  ];

  const cityOptions = [
    { value: "", label: "All Cities" },
    ...cities.map((c) => ({ value: c, label: c })),
  ];

  const typeOptions = [
    { value: "", label: "All Types" },
    ...propertyTypes,
  ];

  const bedroomOptions = [
    { value: "", label: "Any" },
    { value: "1", label: "1 Bedroom" },
    { value: "2", label: "2 Bedrooms" },
    { value: "3", label: "3 Bedrooms" },
    { value: "4", label: "4 Bedrooms" },
    { value: "5", label: "5+ Bedrooms" },
  ];

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="flex-1">
        <section className="bg-white border-b border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold mb-2">
              Browse Properties in Nigeria
            </h1>
            <p className="text-muted mb-6">
              {properties.length} verified properties available
            </p>

            <div className="flex gap-3">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search by location, title, or address..."
                className="flex-1"
              />
              <Button
                variant={showFilters ? "primary" : "secondary"}
                onClick={() => setShowFilters(!showFilters)}
                className="shrink-0"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span className="hidden sm:inline">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="ml-1 w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>

            {showFilters && (
              <div className="mt-4 p-5 rounded-xl bg-surface border border-border">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  <Select
                    label="State"
                    options={stateOptions}
                    value={state}
                    onChange={(e) => {
                      setState(e.target.value);
                      setCity("");
                    }}
                  />
                  <Select
                    label="City"
                    options={cityOptions}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={!state}
                  />
                  <Select
                    label="Property Type"
                    options={typeOptions}
                    value={propertyType}
                    onChange={(e) =>
                      setPropertyType(e.target.value as PropertyType)
                    }
                  />
                  <Select
                    label="Bedrooms"
                    options={bedroomOptions}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                  />
                  <Select
                    label="Price Period"
                    options={[
                      { value: "", label: "Any Period" },
                      { value: "yearly", label: "Per Year" },
                      { value: "monthly", label: "Per Month" },
                    ]}
                    value={priceType}
                    onChange={(e) =>
                      setPriceType(e.target.value as PriceType)
                    }
                  />
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Min Price (₦)
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Max Price (₦)
                    </label>
                    <input
                      type="number"
                      placeholder="No limit"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                {activeFilterCount > 0 && (
                  <div className="mt-4 flex justify-end">
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      <X className="h-3.5 w-3.5" />
                      Clear All Filters
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="section-padding">
          <div className="container-app">
            {loading ? (
              <Loader size="lg" text="Loading properties..." className="py-20" />
            ) : properties.length === 0 ? (
              <EmptyState
                title="No properties found"
                description="Try adjusting your filters or search terms to find more properties."
                action={
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={clearFilters}>
                      Clear Filters
                    </Button>
                    <Link href="/register" className="btn-primary">
                      List Your Property
                    </Link>
                  </div>
                }
              />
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
                      <div className="flex items-center gap-1 text-sm text-muted mb-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {property.city}, {property.state}
                      </div>
                      <div className="flex items-center gap-1 text-xs mb-3">
                        {property.landlordIsVerified ? (
                          <span className="flex items-center gap-0.5 text-emerald-700">
                            <Shield className="h-3 w-3" />Verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-0.5 text-amber-600">
                            <AlertTriangle className="h-3 w-3" />Unverified
                          </span>
                        )}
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
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <AuthProvider>
      <PropertiesContent />
    </AuthProvider>
  );
}
