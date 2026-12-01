"use client"

import { LandingNavbar } from "./components/navbar"
import { HeroSection } from "./components/hero-section"
import { FeaturesSection } from "./components/features-section"
import { LandingFooter } from "./components/footer"

export function LandingPageContent() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <LandingNavbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
      </main>
      <LandingFooter />
    </div>
  )
}
