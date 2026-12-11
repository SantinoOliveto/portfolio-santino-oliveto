import type { Metadata } from "next";
import { Anton, Roboto_Mono } from "next/font/google";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import { MascotSprite } from "@/components/mascot/mascot-sprite";
import { INTRO_KEY } from "@/lib/intro";
import { SmoothScroll } from "@/lib/lenis";
import { asset } from "@/lib/utils";

// Spec §9: precargar solo Anton (es el LCP).
const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-roboto-mono",
  display: "swap",
  preload: false,
});

const switzer = localFont({
  src: "./fonts/Switzer-Variable.woff2",
  weight: "100 900",
  variable: "--font-switzer",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Tato, by Santino Oliveto",
  description: "Tu emprendimiento, tu página. Llamativa y accesible.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: el script de abajo agrega data-intro al <html> antes de hidratar.
    <html
      lang="es-AR"
      suppressHydrationWarning
      className={`${anton.variable} ${robotoMono.variable} ${switzer.variable} antialiased`}
    >
      <head>
        {/* Antes de pintar: visita repetida o reduced motion saltean el loader (spec §6/§9). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip"}catch(e){document.documentElement.dataset.intro="skip"}`,
          }}
        />
        <noscript>
          <style>
            {
              ".js-reveal{visibility:visible!important}.js-curtain{opacity:1!important}.js-loader{display:none!important}"
            }
          </style>
        </noscript>
        {/* Next 16 no enlaza app/favicon.ico si hay icon.svg. Sin link, los navegadores viejos lo piden en la
            raíz del dominio y en GitHub Pages no está ahí (basePath). Los nuevos usan icon.svg. */}
        <link rel="icon" href={asset("/favicon.ico")} sizes="48x48" />
      </head>
      <body>
        <SmoothScroll />
        <MascotSprite />
        {children}
      </body>
    </html>
  );
}
