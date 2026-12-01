"use client"

import { Layers, ShieldCheck, Store } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/card"
import { Badge } from "@repo/ui/badge"
import { APP_CONFIG } from "@/config/app.config"

const demoFeatures = [
  {
    icon: Store,
    title: "Next.js Demo Landing",
    description:
      "Clean storefront shell ready for product catalogs, categories, cart, and checkout pages.",
  },
  {
    icon: Layers,
    title: "Modular NestJS + Demo CRUD",
    description:
      "Pre-configured MongoDB, Swagger API docs, JWT auth, and a clean Demo module to copy for new features.",
  },
  {
    icon: ShieldCheck,
    title: "React Admin Dashboard",
    description:
      "Vite + React 19 dashboard with Redux Toolkit, RTK Query, Tailwind CSS, shadcn/ui, and EN/BN translations.",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="bg-muted/30 py-20 sm:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <Badge variant="outline" className="mb-4">
            Demo Landing Section
          </Badge>
          <h2 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Clean Starter Architecture
          </h2>
          <p className="text-muted-foreground">
            All previous domain modules have been cleared so you can start
            building {APP_CONFIG.appName} cleanly from scratch.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {demoFeatures.map((item) => (
            <Card key={item.title} className="bg-card">
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="size-5" />
                </div>
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {item.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
