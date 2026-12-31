import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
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
        {children}
      </body>
    </html>
  );
}
