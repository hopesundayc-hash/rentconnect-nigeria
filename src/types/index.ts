import { Timestamp } from "firebase/firestore";

export type UserRole = "tenant" | "landlord" | "admin";

export interface User {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  avatar: string;
  isVerified: boolean;
  phoneVerified: boolean;
  verificationStatus:
    | "none"
    | "phone_verified"
    | "documents_uploaded"
    | "pending_review"
    | "verified"
    | "rejected";
  verificationDocs: {
    idDocumentUrl: string;
    videoUrl: string;
    ownershipDocUrl: string;
    submittedAt: Timestamp;
  } | null;
  rejectionReason: string;
  isSuspended: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type PropertyType =
  | "apartment"
  | "house"
  | "self-contain"
  | "flat"
  | "duplex"
  | "shop"
  | "office";

export type PriceType = "yearly" | "monthly";

export type Amenity =
  | "water"
  | "light"
  | "parking"
  | "security"
  | "furnished"
  | "ac"
  | "pop-ceiling"
  | "tiled"
  | "borehole"
  | "cctv"
  | "gym"
  | "pool";

export interface Property {
  id: string;
  landlordId: string;
  landlordName: string;
  landlordPhone: string;
  landlordEmail: string;
  landlordIsVerified: boolean;
  title: string;
  description: string;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  price: number;
  priceType: PriceType;
  state: string;
  city: string;
  address: string;
  amenities: Amenity[];
  images: string[];
  coverImage: string;
  isAvailable: boolean;
  isFlagged: boolean;
  views: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type InspectionStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid";

export interface Inspection {
  id: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  tenantName: string;
  tenantPhone: string;
  propertyTitle: string;
  propertyImage: string;
  propertyAddress: string;
  scheduledDate: Timestamp;
  scheduledTime: string;
  status: InspectionStatus;
  paymentStatus: PaymentStatus;
  paymentRef: string;
  amount: number;
  createdAt: Timestamp;
}

export interface Chat {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  propertyId: string;
  propertyTitle: string;
  lastMessage: string;
  lastMessageAt: Timestamp;
  unreadCount: Record<string, number>;
  createdAt: Timestamp;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: Timestamp;
  read: boolean;
}

export type PaymentType = "inspection" | "listing" | "featured";

export interface Payment {
  id: string;
  userId: string;
  type: PaymentType;
  amount: number;
  reference: string;
  status: "pending" | "success" | "failed";
  metadata: Record<string, string>;
  createdAt: Timestamp;
}

export interface PropertyFilter {
  state?: string;
  city?: string;
  propertyType?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  priceType?: PriceType;
  search?: string;
}

export interface DashboardStats {
  totalProperties: number;
  totalInspections: number;
  pendingInspections: number;
  totalChats: number;
  totalViews: number;
}

export type ReportReason =
  | "fake_listing"
  | "agent_impersonating_landlord"
  | "scam"
  | "wrong_location"
  | "inappropriate"
  | "duplicate"
  | "other";

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: "property" | "user";
  targetId: string;
  targetName: string;
  reason: ReportReason;
  description: string;
  evidence: string[];
  status: "pending" | "reviewed" | "resolved" | "dismissed";
  adminNotes: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface VerificationSubmission {
  id: string;
  landlordId: string;
  landlordName: string;
  landlordEmail: string;
  landlordPhone: string;
  idDocumentUrl: string;
  videoUrl: string;
  ownershipDocUrl: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy: string;
  reviewedAt: Timestamp | null;
  rejectionReason: string;
  createdAt: Timestamp;
}

export const reportReasonLabels: Record<ReportReason, string> = {
  fake_listing: "Fake Listing",
  agent_impersonating_landlord: "Agent Impersonating Landlord",
  scam: "Scam / Fraud",
  wrong_location: "Wrong Location",
  inappropriate: "Inappropriate Content",
  duplicate: "Duplicate Listing",
  other: "Other",
};
