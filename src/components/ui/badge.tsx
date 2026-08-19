import * as React from "react";
import { cn } from "@/lib/utils";

// Hairline outline pill, uppercase label — no filled surfaces.
export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "font-label inline-flex items-center rounded-[22.5px] border border-matcha-800/40 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-matcha-800",
        className
      )}
      {...props}
    />
  );
}
