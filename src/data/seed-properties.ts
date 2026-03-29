import { Timestamp } from "firebase/firestore";
import type { Property } from "@/types";

const now = Timestamp.now();

function mp(o: Partial<Property> & { id: string; title: string; state: string; city: string; price: number }): Property {
  return {
    landlordId: "seed_" + Math.random().toString(36).slice(2, 8),
    landlordName: "Verified Landlord",
    landlordPhone: "+234 800 000 0000",
    landlordEmail: "landlord@example.com",
    landlordIsVerified: true,
    description: "",
    propertyType: "flat" as const,
    bedrooms: 2,
    bathrooms: 2,
    priceType: "yearly" as const,
    address: "",
    amenities: ["water" as const, "light" as const, "security" as const],
    images: [],
    coverImage: "",
    isAvailable: true,
    isFlagged: false,
    views: Math.floor(Math.random() * 200) + 10,
    createdAt: now,
    updatedAt: now,
    ...o,
  };
}

export const seedProperties: Property[] = [
  mp({ id: "seed_1", title: "Spacious 3-Bedroom Flat in Lekki", description: "Beautiful 3-bedroom flat in Lekki Phase 1. POP ceiling, tiled floors, 24/7 security.", propertyType: "flat" as const, bedrooms: 3, bathrooms: 3, price: 2500000, state: "Lagos", city: "Lekki", address: "12 Admiralty Way, Lekki Phase 1", amenities: ["water" as const, "light" as const, "parking" as const, "security" as const, "pop-ceiling" as const, "tiled" as const], coverImage: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80", images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80"], views: 156 }),
  mp({ id: "seed_2", title: "Luxury 2-Bedroom Apartment in Victoria Island", description: "Fully furnished serviced apartment in VI. Ocean view, gym, pool.", propertyType: "apartment" as const, bedrooms: 2, bathrooms: 2, price: 3500000, state: "Lagos", city: "Victoria Island", address: "42 Akin Adesola Street, VI", amenities: ["water" as const, "light" as const, "parking" as const, "security" as const, "furnished" as const, "ac" as const], coverImage: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80", images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80"], views: 243 }),
  mp({ id: "seed_3", title: "Executive 4-Bedroom Duplex in Ikoyi", description: "Stunning detached duplex in gated estate. BQ, garden, generator, CCTV.", propertyType: "duplex" as const, bedrooms: 4, bathrooms: 4, price: 8000000, state: "Lagos", city: "Ikoyi", address: "15 Bourdillon Road, Ikoyi", amenities: ["water" as const, "light" as const, "parking" as const, "security" as const, "furnished" as const, "cctv" as const], coverImage: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80", images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"], views: 89 }),
  mp({ id: "seed_4", title: "Affordable 1-Bedroom Self Contain in Ikeja", description: "Clean self-contain with private bathroom and kitchen.", propertyType: "self-contain" as const, bedrooms: 1, bathrooms: 1, price: 600000, state: "Lagos", city: "Ikeja", address: "8 Obafemi Awolowo Way, Ikeja", coverImage: "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80", images: ["https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80"], views: 312 }),
  mp({ id: "seed_5", title: "2-Bedroom Flat in Surulere", description: "Well-maintained flat. Tiled floors, POP ceiling, running water.", propertyType: "flat" as const, bedrooms: 2, bathrooms: 2, price: 1200000, state: "Lagos", city: "Surulere", address: "25 Adeniran Ogunsanya, Surulere", amenities: ["water" as const, "light" as const, "security" as const, "pop-ceiling" as const], coverImage: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80", images: ["https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80"], views: 198 }),
  mp({ id: "seed_6", title: "Modern 3-Bedroom Duplex in Ajah", description: "Newly built terrace duplex. Fitted kitchen, POP ceiling, covered parking.", propertyType: "duplex" as const, bedrooms: 3, bathrooms: 3, price: 2000000, state: "Lagos", city: "Ajah", address: "7 Chevron Drive, Ajah", amenities: ["water" as const, "light" as const, "security" as const, "borehole" as const], coverImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80", images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"], views: 134 }),
  mp({ id: "seed_7", title: "Cosy 2-Bedroom Flat in Gbagada", description: "Comfortable flat in secure compound. Tiled floors, POP ceiling.", propertyType: "flat" as const, bedrooms: 2, bathrooms: 2, price: 1500000, state: "Lagos", city: "Gbagada", address: "3 Anthony Village Road, Gbagada", amenities: ["water" as const, "light" as const, "security" as const], coverImage: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80", images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80"], views: 167 }),
  mp({ id: "seed_8", title: "Budget 1-Bedroom Apartment in Yaba", description: "Compact 1-bedroom for students. Close to Yaba Tech.", propertyType: "apartment" as const, bedrooms: 1, bathrooms: 1, price: 900000, state: "Lagos", city: "Yaba", address: "14 Herbert Macaulay Way, Yaba", coverImage: "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80", images: ["https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80"], views: 278 }),
  mp({ id: "seed_9", title: "Executive 3-Bedroom Duplex in PHC GRA", description: "Spacious detached duplex in GRA Phase 2. Large compound, BQ, generator.", propertyType: "duplex" as const, bedrooms: 3, bathrooms: 3, price: 3000000, state: "Rivers", city: "Port Harcourt", address: "20 Aba Road, GRA Phase 2, PHC", amenities: ["water" as const, "light" as const, "security" as const, "borehole" as const], coverImage: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80", images: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80"], views: 145 }),
  mp({ id: "seed_10", title: "2-Bedroom Flat in Old GRA", description: "Well-finished flat in serene Old GRA. Tiled, POP ceiling.", propertyType: "flat" as const, bedrooms: 2, bathrooms: 2, price: 1800000, state: "Rivers", city: "Port Harcourt", address: "5 Bori Camp Road, Old GRA, PHC", amenities: ["water" as const, "light" as const, "security" as const], coverImage: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80", images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80"], views: 112 }),
  mp({ id: "seed_11", title: "3-Bedroom Flat in Woji", description: "Spacious flat in secure estate. Fitted kitchen, tiled floors.", propertyType: "flat" as const, bedrooms: 3, bathrooms: 2, price: 1500000, state: "Rivers", city: "Port Harcourt", address: "11 Woji Road, Port Harcourt", amenities: ["water" as const, "light" as const, "security" as const, "borehole" as const], coverImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80", images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"], views: 93 }),
  mp({ id: "seed_12", title: "Affordable 2-Bedroom Apartment in Elelenwo", description: "Budget-friendly 2-bedroom. Good water, prepaid meter.", propertyType: "apartment" as const, bedrooms: 2, bathrooms: 1, price: 800000, state: "Rivers", city: "Port Harcourt", address: "3 Elelenwo Housing Estate, PHC", coverImage: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80", images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80"], views: 201 }),
];

export function getSeedProperties(limitCount?: number): Property[] {
  const phc = seedProperties.filter(p => p.state === "Rivers");
  const lagos = seedProperties.filter(p => p.state === "Lagos");
  const sorted = [...phc, ...lagos];
  return limitCount ? sorted.slice(0, limitCount) : sorted;
}


export function getSeedPropertiesByState(state: string): Property[] {
  return seedProperties.filter(p => p.state === state);
}

export function getFeaturedSeedProperties(): Property[] {
  const lagos = seedProperties.filter(p => p.state === "Lagos").slice(0, 3);
  const phc = seedProperties.filter(p => p.state === "Rivers").slice(0, 3);
  return [...lagos, ...phc];
}
