"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu, LayoutDashboard, X, Moon, Sun } from "lucide-react"
import { Button } from "@repo/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/sheet"
import { Logo } from "@/components/logo"
import { ModeToggle } from "@/components/mode-toggle"
import { useTheme } from "@/components/theme-provider"
import { APP_CONFIG } from "@/config/app.config"

const DASHBOARD_URL =
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:7722"

const navigationItems = [
  { name: "Home", href: "#hero" },
  { name: "Features", href: "#features" },
]

const smoothScrollTo = (targetId: string) => {
  if (targetId.startsWith("#")) {
    const element = document.querySelector(targetId)
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }
  }
}

export function LandingNavbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { setTheme, theme } = useTheme()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="#hero"
          className="flex items-center space-x-2.5 cursor-pointer"
        >
          <Logo size={32} />
          <span className="font-bold tracking-tight">{APP_CONFIG.appName}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navigationItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              onClick={(e) => {
                e.preventDefault()
                smoothScrollTo(item.href)
              }}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {item.name}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center space-x-2">
          <ModeToggle />
          <a href={DASHBOARD_URL} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="cursor-pointer">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </a>
          <a
            href={`${DASHBOARD_URL}/auth/login`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="ghost" className="cursor-pointer">
              Sign In
            </Button>
          </a>
          <a
            href={`${DASHBOARD_URL}/auth/signup`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button className="cursor-pointer">Get Started</Button>
          </a>
        </div>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(true)}
            className="md:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>
          <SheetContent
            side="right"
            className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:w-[360px] [&>button]:hidden"
          >
            <SheetHeader className="border-b p-4">
              <div className="flex items-center gap-2">
                <Logo size={28} />
                <SheetTitle className="text-lg font-semibold">
                  {APP_CONFIG.appName}
                </SheetTitle>
                <div className="ml-auto flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setTheme(theme === "light" ? "dark" : "light")
                    }
                    className="h-8 w-8 cursor-pointer"
                  >
                    <Moon className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Sun className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="h-8 w-8 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </SheetHeader>

            <nav className="flex-1 space-y-1 p-4">
              {navigationItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="flex items-center rounded-lg px-4 py-3 text-base font-medium transition-colors hover:bg-accent"
                  onClick={(e) => {
                    e.preventDefault()
                    setIsOpen(false)
                    setTimeout(() => smoothScrollTo(item.href), 100)
                  }}
                >
                  {item.name}
                </a>
              ))}
            </nav>

            <div className="space-y-3 border-t p-4">
              <a
                href={DASHBOARD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button variant="outline" size="lg" className="w-full">
                  <LayoutDashboard className="mr-2 size-4" />
                  Dashboard
                </Button>
              </a>
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`${DASHBOARD_URL}/auth/login`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="lg" className="w-full">
                    Sign In
                  </Button>
                </a>
                <a
                  href={`${DASHBOARD_URL}/auth/signup`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="lg" className="w-full">
                    Get Started
                  </Button>
                </a>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
