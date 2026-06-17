import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CompliancePack AI — Instant SOC 2 / ISO 27001 Evidence Generator",
  description:
    "Turn scattered security files into a professional, audit-ready compliance pack in under 48 hours. AI-powered SOC 2 and ISO 27001 evidence generation for startups closing enterprise deals.",
  keywords: [
    "SOC 2 compliance",
    "ISO 27001",
    "compliance automation",
    "security documentation",
    "audit-ready",
    "enterprise compliance",
  ],
  authors: [{ name: "CompliancePack AI" }],
  openGraph: {
    title: "CompliancePack AI — Instant SOC 2 / ISO 27001 Evidence Generator",
    description:
      "Emergency SOC 2 / ISO 27001 readiness generator for closing enterprise deals",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
