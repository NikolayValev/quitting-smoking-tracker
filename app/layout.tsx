import type React from "react"
import type { Metadata } from "next"
import { Figtree } from "next/font/google"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { PostHogProvider } from "@/components/posthog-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { ClerkThemeProvider } from "@/components/clerk-theme-provider"
import "./globals.css"

const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-figtree" })

export const metadata: Metadata = {
  // Social crawlers need absolute image URLs; without this the og:image
  // resolves relative and link previews come back blank.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://smoking.nikolayvalev.com"),
  title: "SmokeFree — Quit smoking, one day at a time",
  description:
    "A quit tracker for cigarettes, cannabis, or both: what withdrawal feels like day by day, plans for your triggers, the money you keep, and a sponsor in your corner.",
  keywords: [
    "quit smoking",
    "quit cigarettes",
    "nicotine withdrawal",
    "smoking cessation",
    "stop smoking",
    "quit cannabis",
    "cannabis withdrawal",
  ],
  authors: [{ name: "SmokeFree" }],
  openGraph: {
    title: "SmokeFree — Quit smoking, one day at a time",
    description: "A quit tracker for cigarettes, cannabis, or both: what withdrawal feels like day by day, plans for your triggers, the money you keep, and a sponsor in your corner.",
    type: "website",
    locale: "en_US",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmokeFree" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SmokeFree — Quit smoking, one day at a time",
    description: "A quit tracker for cigarettes, cannabis, or both: what withdrawal feels like day by day, plans for your triggers, the money you keep, and a sponsor in your corner.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  generator: "v0.app",
  // The browser-tab icon is app/favicon.ico, picked up by Next's file
  // convention; only the touch icon needs declaring.
  icons: {
    apple: "/apple-icon.png",
  },
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  // Lets the tab bar reach the bottom edge; it pads itself by the safe area.
  viewportFit: "cover" as const,
  // Matches the header, which is the top of the sky.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0d5899" },
    { media: "(prefers-color-scheme: dark)", color: "#11203e" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // suppressHydrationWarning: next-themes sets the class on <html> before
    // React hydrates, so the server and client markup deliberately differ.
    <html lang="en" suppressHydrationWarning className={`${figtree.variable} ${GeistMono.variable}`}>
      <body className={`font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* Clerk sits inside ThemeProvider so it can read the resolved theme
              and tint its own components to match. */}
          <ClerkThemeProvider>
            <PostHogProvider>
              {children}
              <Analytics />
            </PostHogProvider>
          </ClerkThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
