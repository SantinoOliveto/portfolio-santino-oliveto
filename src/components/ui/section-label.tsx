import { Square } from "@/components/ui/nav-link";
import { cn } from "@/lib/utils";

// Spec §7 SectionLabel: "■ TEXTO" o "[ TEXTO ]", entra con fade (.js-fade, ver Reveal).
export function SectionLabel({
  children,
  bracket,
  className,
}: {
  children: string;
  bracket?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "js-fade flex items-center gap-2 font-mono text-label uppercase",
        className,
      )}
    >
      {bracket ? (
        `[ ${children} ]`
      ) : (
        <>
          <Square active />
          {children}
        </>
      )}
    </p>
  );
}
