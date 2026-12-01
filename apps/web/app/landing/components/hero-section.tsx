"use client"

import Link from "next/link"
import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react"
import { Button } from "@repo/ui/button"
import { Badge } from "@repo/ui/badge"
import { DotPattern } from "@/components/dot-pattern"
import { APP_CONFIG } from "@/config/app.config"

const DASHBOARD_URL =
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:7722"

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-background to-background/80 pt-20 pb-24"
    >
      <div className="absolute inset-0">
        <DotPattern className="opacity-100" size="md" fadeStyle="ellipse" />
      </div>

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 flex justify-center">
            <Badge variant="outline" className="px-4 py-1.5 border-foreground/30">
              <Sparkles className="mr-2 h-3.5 w-3.5" />
              {APP_CONFIG.shortDescription}
            </Badge>
          </div>

          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Welcome to {APP_CONFIG.appName}
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            {APP_CONFIG.description}
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link
              href={DASHBOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" className="text-base cursor-pointer">
                Open Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button
                variant="outline"
                size="lg"
                className="text-base cursor-pointer"
              >
                <ShoppingBag className="mr-2 h-4 w-4" />
                Explore Template
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
