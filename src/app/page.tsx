import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Hero } from "@/components/sections/Hero";
import { SportsIntro } from "@/components/sections/SportsIntro";
import { Badminton } from "@/components/sections/sports/Badminton";
import { Pickleball } from "@/components/sections/sports/Pickleball";
import { TableTennis } from "@/components/sections/sports/TableTennis";
import { Membership } from "@/components/sections/Membership";
import { Academy } from "@/components/sections/Academy";
import { Community } from "@/components/sections/Community";
import { Gallery } from "@/components/sections/Gallery";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <SportsIntro />
        <Badminton />
        <Pickleball />
        <TableTennis />
        <Membership />
        <Academy />
        <Community />
        <Gallery />
        <Contact />
      </main>
      <SiteFooter />
      <FloatingWhatsApp />
    </>
  );
}
