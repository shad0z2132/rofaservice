import { Header, Footer, WorkshopProvider } from "./site-shell";
import type { Metadata } from "next";
import "./globals.css";
import "./pages.css";
import "./ignition.css";
import "./premium.css";
import "./garage.css";
import "./finish.css";
import { getWorkshop } from "../lib/workshop";
import { base } from "../lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ROFA Service | Centru Tehnic Auto Multimarcă",
  description: "Diagnoză auto, revizii și reparații mecanice. Descoperă atelierul ROFA și solicită o programare pentru mașina ta.",
  icons: {
    icon: "/favicon.svg?v=2",
    shortcut: "/favicon.svg?v=2",
  },
};

// Decide before first paint so returning visitors never see a flash of the intro.
const firstVisit = `
  (() => {
    if (location.pathname !== "/" || location.hash || location.search ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("rofa-intro")) return;
      sessionStorage.setItem("rofa-intro", "seen");
    } catch { return; }
    const root = document.documentElement;
    root.setAttribute("data-rofa-intro", "");
    setTimeout(() => root.removeAttribute("data-rofa-intro"), 3000);
  })();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const {profile} = await getWorkshop();
  const business = {
    "@context": "https://schema.org", "@type":"AutoRepair", name:"ROFA Service",
    url:base, image:base+"/media/rofa-share.jpg", logo:base+"/media/rofa.svg",
    telephone:profile.phone || undefined, sameAs:profile.maps ? [profile.maps] : undefined,
    address:profile.city && profile.street ? {"@type":"PostalAddress",addressLocality:profile.city,
      streetAddress:profile.street, addressCountry:"RO"} : undefined
  };
  return (
    <html lang="ro" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: firstVisit }} />
        <link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(business).replace(/</g,"\\u003c")}}/>
        <WorkshopProvider profile={profile}>
        <Header />
        <main id="continut" tabIndex={-1}>{children}</main>
        <Footer />
        </WorkshopProvider>
      </body>
    </html>
  );
}
