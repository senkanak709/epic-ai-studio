import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "EPIC AI STUDIO – Free AI Video & Photo Creation Platform",
  description:
    "Create amazing AI videos, music videos, posters, thumbnails, voiceovers, and social media content for free without login, registration, or subscription.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/epic-icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/epic-icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "EPIC AI STUDIO",
  },
  keywords: [
    "EPIC AI STUDIO",
    "AI video generator",
    "music to video AI",
    "free AI photo editor",
    "AI voiceover Hindi English Odia",
    "online video editor",
  ],
};

export const viewport: Viewport = {
  themeColor: "#05060D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#05060D] text-[#F1F5FF] font-sans antialiased selection:bg-[#8B5CF6]/40 selection:text-white overflow-x-hidden">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
