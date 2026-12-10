// Datos editables del sitio. Todo lo marcado con TODO es placeholder.

// TODO: número real de WhatsApp, formato internacional sin "+" ni espacios (ej. 5491123456789).
export const WHATSAPP_NUMBER = "5490000000000";
// TODO: confirmar el mensaje precargado final.
export const WHATSAPP_MESSAGE =
  "¡Hola, Tato! Vi tu página y quiero una para mi emprendimiento.";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

// TODO: Instagram y mail reales.
export const INSTAGRAM_URL = "https://www.instagram.com/TODO";
export const EMAIL = "TODO@TODO.com";

export const NEW_TAB = "(se abre en otra pestaña)";

export const NAV = [
  { id: "trabajos", label: "Trabajos" },
  { id: "proceso", label: "Proceso" },
  { id: "sobre-mi", label: "Sobre mí" },
] as const;
