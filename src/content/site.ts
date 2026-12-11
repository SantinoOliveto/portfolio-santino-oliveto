// Datos editables del sitio. Todo lo marcado con TODO es placeholder.

// Formato internacional sin "+" ni espacios. Lo usan todos los botones de WhatsApp vía WHATSAPP_URL.
export const WHATSAPP_NUMBER = "5491121895575";
// TODO: confirmar el mensaje precargado final.
export const WHATSAPP_MESSAGE =
  "¡Hola, Santino! Vi tu página y quiero una para mi emprendimiento.";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

// Sin Instagram: el único que hay es personal (docs/decisiones.md).
export const EMAIL = "santinooliveto1@gmail.com";
// Mail con asunto y cuerpo precargados; el cliente completa el rubro en el hueco.
const MAIL_SUBJECT = "Consulta por una landing";
const MAIL_BODY =
  "¡Hola, Santino! Tengo un negocio de ___ y me interesa una página. ¿Lo charlamos?";
export const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent(MAIL_SUBJECT)}&body=${encodeURIComponent(MAIL_BODY)}`;
// En la compu un mailto sin programa de mail configurado no abre nada: ahí va el redactor de Gmail.
export const GMAIL_COMPOSE = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent(MAIL_SUBJECT)}&body=${encodeURIComponent(MAIL_BODY)}`;

export const NEW_TAB = "(se abre en otra pestaña)";

export const NAV = [
  { id: "trabajos", label: "Trabajos" },
  { id: "proceso", label: "Proceso" },
  { id: "sobre-mi", label: "Sobre mí" },
] as const;
