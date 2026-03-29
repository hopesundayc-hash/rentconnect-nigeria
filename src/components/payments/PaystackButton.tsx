"use client";

import React, { useState, useCallback } from "react";
import Button from "@/components/ui/Button";
import { generateReference, formatPaystackAmount } from "@/lib/paystack";
import { createPayment } from "@/lib/firebase-firestore";
import toast from "react-hot-toast";
import { CreditCard } from "lucide-react";

interface PaystackButtonProps {
  email: string;
  amount: number;
  userId: string;
  paymentType: "inspection" | "listing" | "featured";
  metadata?: Record<string, string>;
  onSuccess?: (reference: string) => void;
  onClose?: () => void;
  children?: React.ReactNode;
  className?: string;
}

declare global {
  interface Window {
    PaystackPop: {
      setup: (config: {
        key: string;
        email: string;
        amount: number;
        ref: string;
        callback: (response: { reference: string }) => void;
        onClose: () => void;
      }) => { openIframe: () => void };
    };
  }
}

export default function PaystackButton({
  email,
  amount,
  userId,
  paymentType,
  metadata = {},
  onSuccess,
  onClose,
  children,
  className,
}: PaystackButtonProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = useCallback(async () => {
    setLoading(true);
    const reference = generateReference();
    const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;

    if (!publicKey) {
      toast.error("Payment is not configured. Please contact support.");
      setLoading(false);
      return;
    }

    try {
      await createPayment({
        userId,
        type: paymentType,
        amount,
        reference,
        status: "pending",
        metadata,
      });

      if (typeof window !== "undefined" && window.PaystackPop) {
        const handler = window.PaystackPop.setup({
          key: publicKey,
          email,
          amount: formatPaystackAmount(amount),
          ref: reference,
          callback: (response: { reference: string }) => {
            setLoading(false);
            toast.success("Payment successful!");
            onSuccess?.(response.reference);
          },
          onClose: () => {
            setLoading(false);
            toast("Payment cancelled");
            onClose?.();
          },
        });
        handler.openIframe();
      } else {
        toast.error("Payment system not loaded. Please refresh and try again.");
        setLoading(false);
      }
    } catch {
      toast.error("Failed to initialize payment");
      setLoading(false);
    }
  }, [email, amount, userId, paymentType, metadata, onSuccess, onClose]);

  return (
    <>
      <script src="https://js.paystack.co/v1/inline.js" />
      <Button onClick={handlePayment} loading={loading} className={className}>
        <CreditCard className="h-4 w-4" />
        {children || `Pay ₦${amount.toLocaleString()}`}
      </Button>
    </>
  );
}
