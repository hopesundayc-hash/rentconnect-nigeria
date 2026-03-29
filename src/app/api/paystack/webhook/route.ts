import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { updatePaymentStatus, updateInspectionStatus } from "@/lib/firebase-firestore";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();

    const hash = crypto
      .createHmac("sha512", PAYSTACK_SECRET_KEY)
      .update(body)
      .digest("hex");

    const signature = request.headers.get("x-paystack-signature");

    if (hash !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);

    if (event.event === "charge.success") {
      const { reference } = event.data;

      await updatePaymentStatus(reference, "success");

      const inspectionsQ = query(
        collection(db, "inspections"),
        where("paymentRef", "==", reference)
      );
      const inspectionsSnap = await getDocs(inspectionsQ);
      inspectionsSnap.docs.forEach(async (doc) => {
        const inspection = doc.data();
        if (inspection.status === "pending") {
          await updateInspectionStatus(doc.id, "pending");
        }
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}
