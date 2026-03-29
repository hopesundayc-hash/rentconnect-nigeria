"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Bed,
  Bath,
  Eye,
  Phone,
  MessageSquare,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Share2,
  Check,
  Shield,
  AlertTriangle,
  Flag,
} from "lucide-react";
import { doc, getDoc, updateDoc, increment, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { getOrCreateChat, createInspection } from "@/lib/firebase-firestore";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import Loader from "@/components/ui/Loader";
import ReportModal from "@/components/ui/ReportModal";
import {
  formatCurrency,
  getPropertyTypeLabel,
  getAmenityLabel,
  formatDate,
} from "@/lib/utils";
import toast from "react-hot-toast";
import type { Property, User } from "@/types";

function PropertyDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [landlord, setLandlord] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("10:00");
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    async function fetchProperty() {
      if (!params.id) return;
      try {
        const docRef = doc(db, "properties", params.id as string);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as Property;
          setProperty(data);
          await updateDoc(docRef, { views: increment(1) });

          const landlordSnap = await getDoc(doc(db, "users", data.landlordId));
          if (landlordSnap.exists()) {
            setLandlord(landlordSnap.data() as User);
          }
        } else {
          toast.error("Property not found");
          router.push("/properties");
        }
      } catch {
        toast.error("Error loading property");
      }
      setLoading(false);
    }
    fetchProperty();
  }, [params.id, router]);

  const requireAuth = (action: string) => {
    if (!user) {
      toast.error(`Please login to ${action}`);
      router.push(`/login?redirect=/properties/${params.id}`);
      return false;
    }
    return true;
  };

  const handleChat = async () => {
    if (!requireAuth("chat with landlord") || !property) return;
    try {
      const chatId = await getOrCreateChat(
        user!.uid,
        property.landlordId,
        { [user!.uid]: user!.fullName, [property.landlordId]: property.landlordName },
        property.id,
        property.title
      );
      router.push(user!.role === "landlord" ? `/dashboard/landlord/chats/${chatId}` : `/dashboard/tenant/chats/${chatId}`);
    } catch { toast.error("Failed to start chat"); }
  };

  const handleCall = () => {
    if (!requireAuth("call landlord")) return;
    setShowPhone(true);
  };

  const handleBookInspection = () => {
    if (!requireAuth("book inspection")) return;
    setShowBookingModal(true);
  };

  const submitBooking = async () => {
    if (!property || !user || !bookingDate) { toast.error("Please select a date"); return; }
    setBookingLoading(true);
    try {
      await createInspection({
        propertyId: property.id, tenantId: user.uid, landlordId: property.landlordId,
        tenantName: user.fullName, tenantPhone: user.phone, propertyTitle: property.title,
        propertyImage: property.coverImage || property.images?.[0] || "",
        propertyAddress: `${property.address}, ${property.city}, ${property.state}`,
        scheduledDate: Timestamp.fromDate(new Date(bookingDate)), scheduledTime: bookingTime,
        status: "pending", paymentStatus: "unpaid", paymentRef: "", amount: 2000,
      });
      toast.success("Inspection booked successfully!");
      setShowBookingModal(false);
      router.push("/dashboard/tenant/inspections");
    } catch { toast.error("Failed to book inspection"); }
    setBookingLoading(false);
  };

  const handleShare = () => {
    if (navigator.share) { navigator.share({ title: property?.title, url: window.location.href }); }
    else { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }
  };

  if (loading) return <div className="min-h-screen bg-surface"><Navbar /><Loader size="lg" text="Loading property..." className="py-32" /></div>;
  if (!property) return <div className="min-h-screen bg-surface"><Navbar /><div className="py-32 text-center"><h2 className="text-xl font-semibold mb-2">Property Not Found</h2><Link href="/properties" className="btn-primary mt-4">Browse Properties</Link></div></div>;

  const images = property.images && property.images.length > 0 ? property.images : ["/placeholder-property.jpg"];
  const isVerified = landlord?.isVerified || property.landlordIsVerified;

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-2 text-sm text-muted mb-6">
            <Link href="/properties" className="hover:text-primary">Properties</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground truncate">{property.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="relative rounded-2xl overflow-hidden bg-gray-100 aspect-[4/3]">
                <Image src={images[currentImage]} alt={property.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 66vw" priority />
                {images.length > 1 && (
                  <>
                    <button onClick={() => setCurrentImage((prev) => (prev - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-md transition"><ChevronLeft className="h-5 w-5" /></button>
                    <button onClick={() => setCurrentImage((prev) => (prev + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-md transition"><ChevronRight className="h-5 w-5" /></button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {images.map((_, i) => (<button key={i} onClick={() => setCurrentImage(i)} className={`w-2 h-2 rounded-full transition ${i === currentImage ? "bg-white" : "bg-white/50"}`} />))}
                    </div>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setCurrentImage(i)} className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition ${i === currentImage ? "border-primary" : "border-transparent"}`}>
                      <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="success">{getPropertyTypeLabel(property.propertyType)}</Badge>
                      <Badge variant="info">{property.priceType === "yearly" ? "Per Year" : "Per Month"}</Badge>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold mb-2">{property.title}</h1>
                    <div className="flex items-center gap-1 text-muted"><MapPin className="h-4 w-4" />{property.address}, {property.city}, {property.state}</div>
                  </div>
                  <Button variant="ghost" onClick={handleShare} className="shrink-0"><Share2 className="h-4 w-4" /></Button>
                </div>

                <div className="flex items-center gap-6 text-sm text-muted mb-6">
                  <span className="flex items-center gap-1.5"><Bed className="h-4 w-4" />{property.bedrooms} Bedrooms</span>
                  <span className="flex items-center gap-1.5"><Bath className="h-4 w-4" />{property.bathrooms} Bathrooms</span>
                  <span className="flex items-center gap-1.5"><Eye className="h-4 w-4" />{property.views} Views</span>
                </div>

                <p className="text-3xl font-bold text-primary mb-6">
                  {formatCurrency(property.price)}
                  <span className="text-base font-normal text-muted">/{property.priceType === "yearly" ? "year" : "month"}</span>
                </p>
              </div>

              <div className="card">
                <h2 className="text-lg font-semibold mb-4">Description</h2>
                <p className="text-muted leading-relaxed whitespace-pre-line">{property.description}</p>
              </div>

              {property.amenities && property.amenities.length > 0 && (
                <div className="card">
                  <h2 className="text-lg font-semibold mb-4">Amenities</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {property.amenities.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary" />{getAmenityLabel(amenity)}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="card sticky top-20">
                <h2 className="text-lg font-semibold mb-4">Contact Landlord</h2>
                <div className="flex items-center gap-3 mb-6 p-3 rounded-xl bg-surface">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                    {property.landlordName?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{property.landlordName}</p>
                    {isVerified ? (
                      <div className="flex items-center gap-1 text-xs text-emerald-700"><Shield className="h-3 w-3" />Verified Landlord</div>
                    ) : (
                      <div className="flex items-center gap-1 text-xs text-amber-600"><AlertTriangle className="h-3 w-3" />Unverified</div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Button onClick={handleBookInspection} className="w-full"><CalendarCheck className="h-4 w-4" />Book Inspection</Button>
                  <Button onClick={handleChat} variant="secondary" className="w-full"><MessageSquare className="h-4 w-4" />Chat with Landlord</Button>
                  <Button onClick={handleCall} variant="outline" className="w-full"><Phone className="h-4 w-4" />{showPhone ? property.landlordPhone : "Call Landlord"}</Button>
                </div>

                {!user && (
                  <p className="mt-4 text-xs text-center text-muted">
                    You&apos;ll need to{" "}<Link href={`/login?redirect=/properties/${params.id}`} className="text-primary font-medium">sign in</Link>{" "}to contact the landlord.
                  </p>
                )}

                {user && (
                  <button onClick={() => setShowReportModal(true)} className="mt-4 w-full flex items-center justify-center gap-1.5 text-xs text-muted hover:text-error transition-colors py-2">
                    <Flag className="h-3 w-3" />Report this listing
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <Modal isOpen={showBookingModal} onClose={() => setShowBookingModal(false)} title="Book Property Inspection" size="md">
        <div className="space-y-5">
          <div className="p-3 rounded-lg bg-surface"><p className="font-medium text-sm">{property.title}</p><p className="text-xs text-muted">{property.address}, {property.city}</p></div>
          <div><label className="block text-sm font-medium mb-1.5">Preferred Date</label><input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} min={new Date().toISOString().split("T")[0]} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" required /></div>
          <div><label className="block text-sm font-medium mb-1.5">Preferred Time</label><select value={bookingTime} onChange={(e) => setBookingTime(e.target.value)} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"><option value="09:00">9:00 AM</option><option value="10:00">10:00 AM</option><option value="11:00">11:00 AM</option><option value="12:00">12:00 PM</option><option value="13:00">1:00 PM</option><option value="14:00">2:00 PM</option><option value="15:00">3:00 PM</option><option value="16:00">4:00 PM</option></select></div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200"><p className="text-xs text-amber-700">Inspection fee: {formatCurrency(2000)}. Payment processed after landlord confirmation.</p></div>
          <div className="flex gap-3"><Button variant="secondary" onClick={() => setShowBookingModal(false)} className="flex-1">Cancel</Button><Button onClick={submitBooking} loading={bookingLoading} className="flex-1">Confirm Booking</Button></div>
        </div>
      </Modal>

      {user && (
        <ReportModal
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          targetType="property"
          targetId={property.id}
          targetName={property.title}
          reporterId={user.uid}
          reporterName={user.fullName}
        />
      )}
    </div>
  );
}

export default function PropertyDetailPage() {
  return <AuthProvider><PropertyDetailContent /></AuthProvider>;
}
