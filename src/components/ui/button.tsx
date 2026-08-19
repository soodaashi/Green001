import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost" | "ghost-light" | "text";
type Size = "sm" | "md" | "lg" | "icon";

// The system leans on one filled "primary" CTA and otherwise stays
// outlined/ghost — a single chromatic voice, everything else hairline.
const variantClasses: Record<Variant, string> = {
  primary: "bg-matcha-800 text-cream-50 border border-matcha-800 hover:bg-matcha-900",
  ghost: "border border-matcha-800 text-matcha-800 hover:bg-matcha-100 bg-transparent",
  "ghost-light": "border border-cream-50/70 text-cream-50 hover:bg-white/10 bg-transparent",
  text: "text-matcha-800 hover:opacity-70 bg-transparent",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-sm",
  icon: "h-10 w-10",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-[22.5px] font-label font-medium uppercase tracking-[0.06em] transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-matcha-600 focus-visible:ring-offset-2",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
