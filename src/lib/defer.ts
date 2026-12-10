import type { gsap } from "@/lib/gsap";

// Corre el setup después del primer pintado y cuando el hilo está libre (máx. 600 ms): saca de la
// hidratación el trabajo de lo que está abajo del pliegue (TBT, fase 8). Va registrado en el context
// de useGSAP para que se revierta al desmontar; devuelve la cancelación como cleanup.
export function afterPaint(ctx: gsap.Context, setup: () => void) {
  const run = ctx.add("afterPaint", setup) as () => void;
  const idle = "requestIdleCallback" in window; // Safari no lo tiene
  let id = 0;
  const frame = requestAnimationFrame(() => {
    id = idle
      ? requestIdleCallback(run, { timeout: 600 })
      : window.setTimeout(run, 1);
  });
  return () => {
    cancelAnimationFrame(frame);
    if (idle) cancelIdleCallback(id);
    else clearTimeout(id);
  };
}
