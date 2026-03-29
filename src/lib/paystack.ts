export const PAYSTACK_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";
export const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || "";

export interface PaystackConfig {
  email: string;
  amount: number;
  reference: string;
  onSuccess: (reference: string) => void;
  onClose: () => void;
}

export function generateReference(): string {
  return `RC_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function formatPaystackAmount(amountInNaira: number): number {
  return amountInNaira * 100;
}
