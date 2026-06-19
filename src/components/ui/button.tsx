import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-mono text-sm font-bold uppercase tracking-wider transition-[box-shadow,transform,background-color] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--accent)] text-[var(--accent-foreground)] border-2 border-[var(--accent)] shadow-brut-sm hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-brut active:translate-x-0 active:translate-y-0 active:shadow-brut-sm",
        secondary:
          "bg-transparent text-[var(--foreground)] border-2 border-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-[var(--background)]",
        outline:
          "bg-transparent text-[var(--muted-strong)] border border-[var(--border-strong)] hover:border-[var(--foreground)] hover:text-[var(--foreground)]",
        ghost:
          "bg-transparent text-[var(--muted-strong)] border-0 hover:text-[var(--foreground)]",
        destructive:
          "bg-[var(--destructive)] text-[var(--background)] border-2 border-[var(--destructive)] hover:bg-transparent hover:text-[var(--destructive)]",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
