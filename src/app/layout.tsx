import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import { site } from "@/config/site";
import { EnquiryProvider } from "@/components/enquiry/EnquiryProvider";
import { MotionProvider } from "@/components/providers/MotionProvider";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const title = `${site.name} | Badminton, Pickleball & Table Tennis in ${site.location.city}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "badminton court Bengaluru",
    "pickleball Bengaluru",
    "table tennis Bengaluru",
    "indoor sports arena Bengaluru",
    "badminton coaching Bengaluru",
    "Citi Smashers Academy",
    "Play4All Arena",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: site.name,
    title,
    description: site.description,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Inside Play4All Arena, Bengaluru" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    images: ["/og-image.jpg"],
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#080D17",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  name: site.name,
  description: site.description,
  url: site.url,
  image: `${site.url}/og-image.jpg`,
  address: {
    "@type": "PostalAddress",
    ...(site.location.streetAddress && { streetAddress: site.location.streetAddress }),
    addressLocality: site.location.city,
    addressRegion: site.location.region,
    addressCountry: "IN",
  },
  ...(site.contact.phone && { telephone: site.contact.phone }),
  ...(site.contact.email && { email: site.contact.email }),
  sameAs: Object.values(site.social).filter(Boolean),
  sport: ["Badminton", "Pickleball", "Table Tennis"],
  subOrganization: {
    "@type": "SportsOrganization",
    name: site.academy.name,
    sport: "Badminton",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${inter.variable}`}>
      <head>
        <link rel="preload" as="image" href="/images/posters/homepage-mobile.webp" media="(max-width: 767px), (max-width: 1023px) and (orientation: portrait)" fetchPriority="high" />
        <link rel="preload" as="image" href="/images/posters/homepage-desktop.webp" media="(min-width: 1024px), (min-width: 768px) and (orientation: landscape)" fetchPriority="high" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <MotionProvider>
          <EnquiryProvider>{children}</EnquiryProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
