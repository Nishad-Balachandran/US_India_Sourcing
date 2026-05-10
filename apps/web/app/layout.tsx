import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "huhu.com | Agentic B2B Sourcing",
  description: "huhu.com helps buyers and suppliers run trust-first, AI-powered sourcing workflows across US-India trade.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
