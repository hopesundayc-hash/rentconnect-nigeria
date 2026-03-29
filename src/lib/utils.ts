import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | { toDate: () => Date }): string {
  const d = date instanceof Date ? date : date.toDate();
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatTimestamp(timestamp: {
  toDate: () => Date;
}): string {
  return formatDate(timestamp);
}

export function timeAgo(timestamp: { toDate: () => Date }): string {
  const now = new Date();
  const date = timestamp.toDate();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(date);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function generateChatId(uid1: string, uid2: string): string {
  return [uid1, uid2].sort().join("_");
}

export function getAmenityLabel(amenity: string): string {
  const labels: Record<string, string> = {
    water: "Water Supply",
    light: "Stable Light",
    parking: "Parking Space",
    security: "Security",
    furnished: "Furnished",
    ac: "Air Conditioning",
    "pop-ceiling": "POP Ceiling",
    tiled: "Tiled Floor",
    borehole: "Borehole",
    cctv: "CCTV",
    gym: "Gym",
    pool: "Swimming Pool",
  };
  return labels[amenity] || amenity;
}

export function getPropertyTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    apartment: "Apartment",
    house: "House",
    "self-contain": "Self Contain",
    flat: "Flat",
    duplex: "Duplex",
    shop: "Shop",
    office: "Office",
  };
  return labels[type] || type;
}

export function classNames(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
