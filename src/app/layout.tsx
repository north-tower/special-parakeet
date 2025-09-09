import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import PortfolioFooter from "@/components/PortfolioFooter";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Modern Location Tracker | Interactive Map & GPS Location Manager",
  description: "A modern, interactive location tracking application built with Next.js, React, and Mapbox. Add, manage, and visualize your favorite locations with GPS precision and beautiful maps.",
  keywords: ["location tracker", "GPS", "interactive maps", "location manager", "Mapbox", "React", "Next.js", "portfolio project"],
  authors: [{ name: "north-tower", url: "https://github.com/north-tower" }],
  creator: "north-tower",
  openGraph: {
    title: "Modern Location Tracker | Interactive Map & GPS Location Manager",
    description: "A modern, interactive location tracking application with beautiful maps and GPS precision.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Modern Location Tracker | Interactive Map & GPS Location Manager",
    description: "A modern, interactive location tracking application with beautiful maps and GPS precision.",
    creator: "@north-tower",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code", // Replace with actual verification code
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="min-h-screen flex flex-col">
          <main className="flex-1">
            {children}
          </main>
          <PortfolioFooter />
        </div>
      </body>
    </html>
  );
}
