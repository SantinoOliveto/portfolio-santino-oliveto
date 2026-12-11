"use client";

import { ButtonWhatsApp } from "@/components/ui/button-whatsapp";
import { GridLines } from "@/components/ui/grid-lines";
import { Reveal } from "@/components/ui/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { CONTACT } from "@/content/sections";

export function Contact() {
  return (
    <section
      id="contacto"
      data-theme="orange"
      aria-labelledby="contacto-title"
      className="relative flex min-h-svh flex-col bg-surface text-ink"
    >
      <GridLines />
      {/* Ronda 1: sin mascota, todo centrado. El titular llena el ancho (HABLEMOS mide ~3.8em). */}
      <Reveal className="relative shell flex flex-1 flex-col items-center justify-center pt-(--header-h) pb-16 text-center md:pb-24">
        <SectionLabel bracket>{CONTACT.label}</SectionLabel>
        <h2
          id="contacto-title"
          className="js-title mt-6 font-display text-[calc((100vw-2*var(--margin))/3.85)] leading-[0.85] tracking-[-0.02em] uppercase md:text-[clamp(4.5rem,22vw,26rem)]"
        >
          {CONTACT.title}
        </h2>
        <div data-cursor="dale" className="js-fade mt-10 md:mt-14">
          <ButtonWhatsApp label="Escribime por WhatsApp" size="lg" />
        </div>
      </Reveal>
    </section>
  );
}
