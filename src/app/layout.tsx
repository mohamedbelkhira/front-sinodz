import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "SinoDz — Votre prochain véhicule, en toute confiance", template: "%s | SinoDz" },
  description: "Découvrez les véhicules SinoDz à importer depuis la Chine ou disponibles en Algérie. Comparez les modèles et suivez votre commande.",
  icons: { icon: "/brand/sinodz-logo.jpeg", apple: "/brand/sinodz-logo.jpeg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <a href="#main-content" className="fixed left-4 top-4 z-[100] -translate-y-32 rounded bg-white px-5 py-3 text-sm focus:translate-y-0">Aller au contenu</a>
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
