import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: { default: "Lumora — Stories worth sharing", template: "%s · Lumora" }, description: "Discover movies, find your perfect seats, and book a night at the movies with Lumora.", openGraph: { title: "Lumora", description: "Your next great night starts here.", type: "website" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Providers><SiteHeader /><main className="min-h-[75vh]">{children}</main><SiteFooter /></Providers></body></html>;
}
