import type { Metadata } from "next";

import "./globals.css";
import { Toaster } from "react-hot-toast";
export const metadata: Metadata = {
  title: "RentConnect Nigeria | Find Houses, Apartments & Flats Without Agents",
  description:
    "RentConnect Nigeria connects tenants directly with verified landlords. Browse houses, apartments, self-contain, and flats across Nigeria without agent fees. No agents, no scams.",
  keywords:
    "rent house Nigeria, apartments Lagos, rent without agents, landlord tenant, property listing Nigeria, self-contain Lagos, duplex Abuja",
  openGraph: {
    title: "RentConnect Nigeria | Find Houses Without Agents",
    description:
      "Connect directly with verified landlords. No agent fees, no scams.",
    type: "website",
    locale: "en_NG",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="font-sans h-full">
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: "12px",
              padding: "12px 16px",
              fontSize: "14px",
            },
            success: {
              style: {
                background: "#ecfdf5",
                color: "#065f46",
                border: "1px solid #a7f3d0",
              },
              iconTheme: {
                primary: "#10b981",
                secondary: "#fff",
              },
            },
            error: {
              style: {
                background: "#fef2f2",
                color: "#991b1b",
                border: "1px solid #fecaca",
              },
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
