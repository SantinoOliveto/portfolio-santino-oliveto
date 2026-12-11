"use client";

import type { ComponentProps, MouseEvent } from "react";
import { GMAIL_COMPOSE, MAILTO } from "@/content/site";

// Link al mail con asunto y cuerpo precargados. En el celu va el mailto: abre la app de mail
// (en Android deja elegir Gmail). En la compu (mouse o trackpad) abre Gmail en otra pestaña:
// sin programa de mail configurado, el mailto no hace nada. El href queda en mailto para
// "copiar dirección" y para cuando no hay JS.
export function MailLink(props: Omit<ComponentProps<"a">, "href">) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    props.onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    e.preventDefault();
    window.open(GMAIL_COMPOSE, "_blank", "noopener,noreferrer");
  };
  return <a {...props} href={MAILTO} onClick={onClick} />;
}
