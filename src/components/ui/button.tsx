import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "accent"
  | "danger"
  | "success";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary/90 border border-transparent shadow-[var(--shadow-soft)]",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-secondary/90 border border-transparent shadow-[var(--shadow-soft)]",
  accent:
    "bg-accent text-accent-foreground hover:bg-accent/90 border border-transparent shadow-[var(--shadow-soft)]",
  outline:
    "bg-transparent text-foreground border border-border hover:bg-muted hover:border-foreground/15",
  ghost: "bg-transparent text-foreground hover:bg-muted border border-transparent",
  danger: "bg-error text-error-foreground hover:bg-error/90 border border-transparent",
  success: "bg-success text-success-foreground hover:bg-success/90 border border-transparent",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
  icon: "h-10 w-10",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-[var(--radius-btn)] font-medium transition-all duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "active:translate-y-px disabled:opacity-50 disabled:pointer-events-none",
          "min-h-[44px]",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
