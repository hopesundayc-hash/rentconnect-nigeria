import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  onSnapshot,
  increment,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import type {
  Property,
  Inspection,
  Chat,
  ChatMessage,
  Payment,
  PropertyFilter,
  Report,
  VerificationSubmission,
} from "@/types";

// ========== PROPERTIES ==========

export async function createProperty(
  property: Omit<Property, "id" | "createdAt" | "updatedAt" | "views" | "isFlagged">
) {
  const docRef = doc(collection(db, "properties"));
  await setDoc(docRef, {
    ...property,
    id: docRef.id,
    views: 0,
    isFlagged: false,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function updateProperty(
  id: string,
  data: Partial<Property>
) {
  const docRef = doc(db, "properties", id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteProperty(id: string) {
  await deleteDoc(doc(db, "properties", id));
}

export async function getProperty(id: string): Promise<Property | null> {
  const docRef = doc(db, "properties", id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as Property;
  }
  return null;
}

export async function incrementPropertyViews(id: string) {
  const docRef = doc(db, "properties", id);
  await updateDoc(docRef, { views: increment(1) });
}

export async function getProperties(
  filters?: PropertyFilter,
  limitCount?: number
): Promise<Property[]> {
  const constraints: ReturnType<typeof where | typeof orderBy | typeof limit>[] = [];

  constraints.push(where("isAvailable", "==", true));

  if (filters?.state) {
    constraints.push(where("state", "==", filters.state));
  }
  if (filters?.city) {
    constraints.push(where("city", "==", filters.city));
  }
  if (filters?.propertyType) {
    constraints.push(where("propertyType", "==", filters.propertyType));
  }
  if (filters?.bedrooms) {
    constraints.push(where("bedrooms", "==", filters.bedrooms));
  }
  if (filters?.priceType) {
    constraints.push(where("priceType", "==", filters.priceType));
  }

  constraints.push(orderBy("createdAt", "desc"));

  if (limitCount) {
    constraints.push(limit(limitCount));
  }

  const q = query(collection(db, "properties"), ...constraints);
  const snapshot = await getDocs(q);
  let properties = snapshot.docs.map((doc) => doc.data() as Property);

  if (filters?.minPrice !== undefined) {
    properties = properties.filter((p) => p.price >= filters.minPrice!);
  }
  if (filters?.maxPrice !== undefined) {
    properties = properties.filter((p) => p.price <= filters.maxPrice!);
  }
  if (filters?.search) {
    const searchLower = filters.search.toLowerCase();
    properties = properties.filter(
      (p) =>
        p.title.toLowerCase().includes(searchLower) ||
        p.city.toLowerCase().includes(searchLower) ||
        p.state.toLowerCase().includes(searchLower) ||
        p.address.toLowerCase().includes(searchLower)
    );
  }

  return properties;
}

export async function getLandlordProperties(
  landlordId: string
): Promise<Property[]> {
  const q = query(
    collection(db, "properties"),
    where("landlordId", "==", landlordId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as Property);
}

export async function getAllProperties(): Promise<Property[]> {
  const q = query(collection(db, "properties"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as Property);
}

export function subscribeToProperties(
  callback: (properties: Property[]) => void,
  filters?: PropertyFilter
): Unsubscribe {
  const constraints: ReturnType<typeof where | typeof orderBy>[] = [];
  constraints.push(where("isAvailable", "==", true));
  if (filters?.state) constraints.push(where("state", "==", filters.state));
  if (filters?.propertyType)
    constraints.push(where("propertyType", "==", filters.propertyType));
  constraints.push(orderBy("createdAt", "desc"));

  const q = query(collection(db, "properties"), ...constraints);
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map((doc) => doc.data() as Property));
  });
}

// ========== INSPECTIONS ==========

export async function createInspection(
  inspection: Omit<Inspection, "id" | "createdAt">
) {
  const docRef = doc(collection(db, "inspections"));
  await setDoc(docRef, {
    ...inspection,
    id: docRef.id,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function updateInspectionStatus(
  id: string,
  status: Inspection["status"]
) {
  const docRef = doc(db, "inspections", id);
  await updateDoc(docRef, { status });
}

export async function getTenantInspections(
  tenantId: string
): Promise<Inspection[]> {
  const q = query(
    collection(db, "inspections"),
    where("tenantId", "==", tenantId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as Inspection);
}

export async function getLandlordInspections(
  landlordId: string
): Promise<Inspection[]> {
  const q = query(
    collection(db, "inspections"),
    where("landlordId", "==", landlordId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as Inspection);
}

// ========== CHATS ==========

export async function getOrCreateChat(
  uid1: string,
  uid2: string,
  names: Record<string, string>,
  propertyId: string,
  propertyTitle: string
): Promise<string> {
  const chatId = [uid1, uid2].sort().join("_");
  const chatRef = doc(db, "chats", chatId);
  const chatSnap = await getDoc(chatRef);

  if (!chatSnap.exists()) {
    await setDoc(chatRef, {
      id: chatId,
      participants: [uid1, uid2],
      participantNames: names,
      propertyId,
      propertyTitle,
      lastMessage: "",
      lastMessageAt: Timestamp.now(),
      unreadCount: { [uid1]: 0, [uid2]: 0 },
      createdAt: Timestamp.now(),
    });
  }

  return chatId;
}

export async function sendMessage(
  chatId: string,
  senderId: string,
  text: string
) {
  const messagesRef = collection(db, "chats", chatId, "messages");
  const msgRef = doc(messagesRef);

  const batch = writeBatch(db);

  batch.set(msgRef, {
    id: msgRef.id,
    senderId,
    text,
    createdAt: Timestamp.now(),
    read: false,
  });

  const chatRef = doc(db, "chats", chatId);
  const chatSnap = await getDoc(chatRef);
  const chatData = chatSnap.data() as Chat;
  const receiverId = chatData.participants.find((p) => p !== senderId);

  batch.update(chatRef, {
    lastMessage: text,
    lastMessageAt: Timestamp.now(),
    ...(receiverId
      ? { [`unreadCount.${receiverId}`]: increment(1) }
      : {}),
  });

  await batch.commit();
}

export function subscribeToChats(
  uid: string,
  callback: (chats: Chat[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "chats"),
    where("participants", "array-contains", uid),
    orderBy("lastMessageAt", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map((doc) => doc.data() as Chat));
  });
}

export function subscribeToMessages(
  chatId: string,
  callback: (messages: ChatMessage[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "chats", chatId, "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map((doc) => doc.data() as ChatMessage));
  });
}

export async function markChatAsRead(chatId: string, uid: string) {
  const chatRef = doc(db, "chats", chatId);
  await updateDoc(chatRef, {
    [`unreadCount.${uid}`]: 0,
  });

  const messagesRef = collection(db, "chats", chatId, "messages");
  const q = query(
    messagesRef,
    where("senderId", "!=", uid),
    where("read", "==", false)
  );
  const snapshot = await getDocs(q);
  const batch = writeBatch(db);
  snapshot.docs.forEach((doc) => {
    batch.update(doc.ref, { read: true });
  });
  await batch.commit();
}

// ========== PAYMENTS ==========

export async function createPayment(
  payment: Omit<Payment, "id" | "createdAt">
) {
  const docRef = doc(collection(db, "payments"));
  await setDoc(docRef, {
    ...payment,
    id: docRef.id,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function updatePaymentStatus(
  reference: string,
  status: Payment["status"]
) {
  const q = query(
    collection(db, "payments"),
    where("reference", "==", reference)
  );
  const snapshot = await getDocs(q);
  snapshot.docs.forEach(async (d) => {
    await updateDoc(doc(db, "payments", d.id), { status });
  });
}

export async function getUserPayments(userId: string): Promise<Payment[]> {
  const q = query(
    collection(db, "payments"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as Payment);
}

// ========== VERIFICATION ==========

export async function submitVerification(
  data: Omit<VerificationSubmission, "id" | "status" | "reviewedBy" | "reviewedAt" | "rejectionReason" | "createdAt">
) {
  const docRef = doc(collection(db, "verification_submissions"));
  await setDoc(docRef, {
    ...data,
    id: docRef.id,
    status: "pending",
    reviewedBy: "",
    reviewedAt: null,
    rejectionReason: "",
    createdAt: Timestamp.now(),
  });

  await updateDoc(doc(db, "users", data.landlordId), {
    verificationStatus: "pending_review",
    verificationDocs: {
      idDocumentUrl: data.idDocumentUrl,
      videoUrl: data.videoUrl,
      ownershipDocUrl: data.ownershipDocUrl,
      submittedAt: Timestamp.now(),
    },
  });

  return docRef.id;
}

export async function approveVerification(submissionId: string, reviewerId: string) {
  const subRef = doc(db, "verification_submissions", submissionId);
  const subSnap = await getDoc(subRef);
  if (!subSnap.exists()) throw new Error("Submission not found");

  const submission = subSnap.data() as VerificationSubmission;

  await updateDoc(subRef, {
    status: "approved",
    reviewedBy: reviewerId,
    reviewedAt: Timestamp.now(),
  });

  await updateDoc(doc(db, "users", submission.landlordId), {
    isVerified: true,
    verificationStatus: "verified",
  });

  const propsQ = query(
    collection(db, "properties"),
    where("landlordId", "==", submission.landlordId)
  );
  const propsSnap = await getDocs(propsQ);
  const batch = writeBatch(db);
  propsSnap.docs.forEach((d) => {
    batch.update(d.ref, { landlordIsVerified: true });
  });
  await batch.commit();
}

export async function rejectVerification(submissionId: string, reviewerId: string, reason: string) {
  const subRef = doc(db, "verification_submissions", submissionId);
  const subSnap = await getDoc(subRef);
  if (!subSnap.exists()) throw new Error("Submission not found");

  const submission = subSnap.data() as VerificationSubmission;

  await updateDoc(subRef, {
    status: "rejected",
    reviewedBy: reviewerId,
    reviewedAt: Timestamp.now(),
    rejectionReason: reason,
  });

  await updateDoc(doc(db, "users", submission.landlordId), {
    verificationStatus: "rejected",
    rejectionReason: reason,
  });
}

export async function getPendingVerifications(): Promise<VerificationSubmission[]> {
  const q = query(
    collection(db, "verification_submissions"),
    where("status", "==", "pending"),
    orderBy("createdAt", "asc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as VerificationSubmission);
}

export async function getAllVerifications(): Promise<VerificationSubmission[]> {
  const q = query(
    collection(db, "verification_submissions"),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as VerificationSubmission);
}

export async function getVerification(id: string): Promise<VerificationSubmission | null> {
  const docSnap = await getDoc(doc(db, "verification_submissions", id));
  if (docSnap.exists()) return docSnap.data() as VerificationSubmission;
  return null;
}

// ========== REPORTS ==========

export async function createReport(
  report: Omit<Report, "id" | "status" | "adminNotes" | "createdAt" | "updatedAt">
) {
  const docRef = doc(collection(db, "reports"));
  await setDoc(docRef, {
    ...report,
    id: docRef.id,
    status: "pending",
    adminNotes: "",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  if (report.targetType === "property") {
    await updateDoc(doc(db, "properties", report.targetId), {
      isFlagged: true,
    });
  }

  return docRef.id;
}

export async function getReports(status?: Report["status"]): Promise<Report[]> {
  const constraints: ReturnType<typeof where | typeof orderBy>[] = [];
  if (status) {
    constraints.push(where("status", "==", status));
  }
  constraints.push(orderBy("createdAt", "desc"));
  const q = query(collection(db, "reports"), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as Report);
}

export async function getPendingReportsCount(): Promise<number> {
  const q = query(
    collection(db, "reports"),
    where("status", "==", "pending")
  );
  const snapshot = await getDocs(q);
  return snapshot.size;
}

export async function updateReportStatus(
  id: string,
  status: Report["status"],
  adminNotes: string
) {
  await updateDoc(doc(db, "reports", id), {
    status,
    adminNotes,
    updatedAt: Timestamp.now(),
  });
}

export async function getPropertyReports(propertyId: string): Promise<Report[]> {
  const q = query(
    collection(db, "reports"),
    where("targetType", "==", "property"),
    where("targetId", "==", propertyId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as Report);
}

// ========== ADMIN ==========

export async function getAllUsers(): Promise<import("@/types").User[]> {
  const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as import("@/types").User);
}

export async function suspendUser(userId: string, suspend: boolean) {
  await updateDoc(doc(db, "users", userId), { isSuspended: suspend });
}

export async function getAdminStats() {
  const [usersSnap, propsSnap, verificationsSnap, reportsSnap] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(collection(db, "properties")),
    getDocs(query(collection(db, "verification_submissions"), where("status", "==", "pending"))),
    getDocs(query(collection(db, "reports"), where("status", "==", "pending"))),
  ]);

  const users = usersSnap.docs.map((d) => d.data() as import("@/types").User);

  return {
    totalUsers: usersSnap.size,
    totalLandlords: users.filter((u) => u.role === "landlord").length,
    totalTenants: users.filter((u) => u.role === "tenant").length,
    totalProperties: propsSnap.size,
    pendingVerifications: verificationsSnap.size,
    pendingReports: reportsSnap.size,
  };
}
