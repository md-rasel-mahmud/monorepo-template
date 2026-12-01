import type { Metadata } from "next"
import { ThemeProvider } from "@/components/theme-provider"
import { APP_CONFIG } from "@/config/app.config"
import "./globals.css"
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: `${APP_CONFIG.appName} - ${APP_CONFIG.shortDescription}`,
  description: APP_CONFIG.description,
  keywords: [
    APP_CONFIG.appName,
    APP_CONFIG.slug,
    "ecommerce",
    "online store",
    "starter template",
    "bangladesh",
  ],
  openGraph: {
    title: `${APP_CONFIG.appName} - ${APP_CONFIG.shortDescription}`,
    description: APP_CONFIG.description,
    type: "website",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", inter.variable)}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark')}else if(t==='light'){document.documentElement.classList.remove('dark')}else if(window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.classList.add('dark')}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <ThemeProvider defaultTheme="system" storageKey="theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
