"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { MOTION_OK } from "@/lib/gsap";

const Cursor = dynamic(() => import("@/components/ui/cursor"), { ssr: false });
const QUERY = `${MOTION_OK} and (hover: hover) and (pointer: fine)`;

// El chunk del cursor se pide solo con mouse y sin reduced motion; fuera del JS inicial.
export function CursorMount() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return on ? <Cursor /> : null;
}
