import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";
import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { Includes } from "@/components/sections/includes";
import { Loader } from "@/components/sections/loader";
import { Process } from "@/components/sections/process";
import { Proposal } from "@/components/sections/proposal";
import { Works } from "@/components/sections/works";
import { CursorMount } from "@/components/ui/cursor-mount";
import { GridLines } from "@/components/ui/grid-lines";
import { Scrollbar } from "@/components/ui/scrollbar";
import { WhatsAppFloat } from "@/components/ui/whatsapp-float";
import { SectionWipes } from "@/components/ui/wipes";
import type { ReactNode } from "react";

// Envoltorio del barrido entre colores: su fondo (y grilla) es el de la sección anterior.
const wipe = (from: "orange" | "black", section: ReactNode) => (
  <div data-wipe data-theme={from} className="relative bg-surface">
    <GridLines />
    {section}
  </div>
);

export default function Home() {
  return (
    <>
      <Loader />
      <Header />
      {/* relative z-10: el main tapa al footer (cortina) hasta que el CTA termina de subir. */}
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        <Hero />
        <Proposal />
        <Works />
        {wipe("black", <Includes />)}
        {wipe("orange", <Process />)}
        {wipe("black", <About />)}
        <Contact />
      </main>
      <Footer />
      <WhatsAppFloat />
      <SectionWipes />
      <Scrollbar />
      <CursorMount />
    </>
  );
}
