import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-[10px] border border-border bg-cream-50 px-3 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-matcha-700",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-[10px] border border-border bg-cream-50 px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-matcha-700 resize-none",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
