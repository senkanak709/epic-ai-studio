import React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomeShowcase } from "@/components/HomeShowcase";

export default function HomePage() {
  return (
    <div className="min-h-screen epic-bg-aurora">
      <Navbar />
      <main>
        <HomeShowcase />
      </main>
      <Footer />
    </div>
  );
}
