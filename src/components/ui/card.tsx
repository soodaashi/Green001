import * as React from "react";
import { cn } from "@/lib/utils";

// Hairline border, zero shadow — separation comes from whitespace, not elevation.
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-[15px] border border-border bg-card", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-4", className)} {...props} />;
}
