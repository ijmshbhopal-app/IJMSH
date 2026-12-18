"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-sans text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] disabled:pointer-events-none disabled:opacity-50 min-h-[44px] cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--navy)] text-[var(--on-navy)] hover:bg-[var(--navy-hover)] shadow-sm",
        gold: "bg-[var(--gold-solid)] text-[var(--gold-ink)] hover:brightness-105 shadow-sm",
        outline:
          "border border-[var(--navy)] text-[var(--navy)] bg-transparent hover:bg-[var(--chip)]",
        ghost: "text-[var(--ink)] hover:bg-[var(--chip)]",
        destructive:
          "bg-[var(--danger)] text-white hover:opacity-90 shadow-sm",
      },
      size: {
        default: "px-4 py-2.5",
        sm: "min-h-[40px] px-3 py-1.5 text-xs",
        lg: "px-6 py-3 text-base",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);
Button.displayName = "Button";
