import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Artit - Community Article Platform",
  description: "Share and read article-based content with the community.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-[hsl(var(--background))] text-[hsl(var(--foreground))] selection:bg-orange-500/25 selection:text-orange-200`}
      >
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            {/* Ambient background glow */}
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
              <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-orange-600/8 blur-[120px]" />
              <div className="absolute top-1/3 -right-60 h-[500px] w-[500px] rounded-full bg-indigo-600/6 blur-[140px]" />
            </div>
            <div className="relative z-10 flex flex-col flex-1">
              <Navbar />
              <main className="flex min-h-0 flex-1 flex-col">{children}</main>
              <footer className="border-t border-[hsl(var(--border)/0.5)] py-8 px-4 mt-16">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[hsl(var(--muted-foreground))]">
                  <span className="font-bold text-lg">
                    <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">art</span>
                    <span className="text-[hsl(var(--foreground)/0.7)]">it</span>
                  </span>
                  <p>© {new Date().getFullYear()} Artit — Community Article Platform</p>
                </div>
              </footer>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
