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
type Size = "sm" | "md" | "lg" | "icon" | "iconSm";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-hover shadow-sm border border-transparent",
  secondary:
    "bg-surface-sky text-info-foreground hover:bg-info-soft border border-transparent",
  outline:
    "bg-transparent text-foreground border border-border hover:bg-surface-muted hover:border-border-strong shadow-xs",
  ghost: "bg-transparent text-foreground hover:bg-surface-muted border border-transparent",
  accent:
    "bg-brand-soft text-brand-active hover:bg-brand-soft/70 border border-transparent",
  danger: "bg-error-soft text-error-foreground hover:bg-error/10 border border-transparent",
  success: "bg-success-soft text-success-foreground hover:bg-success/15 border border-transparent",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[0.82rem] gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-[0.95rem] gap-2",
  icon: "h-11 w-11",
  iconSm: "h-9 w-9",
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
          "inline-flex items-center justify-center rounded-[var(--radius-btn)] font-semibold transition-colors duration-150",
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