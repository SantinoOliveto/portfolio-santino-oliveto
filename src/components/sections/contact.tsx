"use client";

import { useRef } from "react";
import { Mascot, type MascotHandle } from "@/components/mascot/mascot";
import { ButtonWhatsApp } from "@/components/ui/button-whatsapp";
import { GridLines } from "@/components/ui/grid-lines";
import { Reveal } from "@/components/ui/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { CONTACT } from "@/content/sections";

export function Contact() {
  const mascot = useRef<MascotHandle>(null);
  // Spec §5.9/§8: guiña al hover (mouse) y al tocar el botón (touch). En reduced motion wink() no hace nada.
  const wink = () => mascot.current?.wink();

  return (
    <section
      id="contacto"
      data-theme="orange"
      aria-labelledby="contacto-title"
      className="relative flex min-h-svh flex-col bg-surface text-ink"
    >
      <GridLines />
      <Reveal className="relative shell grid-page flex-1 content-center gap-y-10 pt-[calc(var(--header-h)+2rem)] pb-16 md:content-end md:pb-24">
        <div className="col-span-full md:col-span-5 lg:col-span-8">
          <SectionLabel bracket>{CONTACT.label}</SectionLabel>
          <h2
            id="contacto-title"
            className="js-title mt-6 font-display text-display-xxl uppercase"
          >
            {CONTACT.title}
          </h2>
          <div
            data-cursor="dale"
            className="js-fade mt-10 md:mt-14"
            onPointerDown={wink}
          >
            <ButtonWhatsApp label="Escribime por WhatsApp" size="lg" />
          </div>
        </div>
        <div
          className="js-fade col-span-full row-start-1 mx-auto w-[min(70vw,20rem)] md:col-span-3 md:row-start-auto md:mx-0 md:w-full md:max-w-[480px] md:justify-self-end lg:col-span-4"
          onPointerEnter={(e) => e.pointerType === "mouse" && wink()}
        >
          <Mascot
            ref={mascot}
            variant="color"
            className="aspect-square w-full"
          />
        </div>
      </Reveal>
    </section>
  );
}
