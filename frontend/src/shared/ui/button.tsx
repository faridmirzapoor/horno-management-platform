import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // آبی اصلی — گرادیان + سایه + انیمیشن خروج رنگ (بدون translate)
        default:
          "relative overflow-hidden bg-gradient-to-b from-primary to-primary/90 text-primary-foreground " +
          "shadow-[0_1px_2px_0_rgb(0_0_0_/_0.05),0_2px_6px_-2px_hsl(var(--primary)/0.3)] " +
          "ring-1 ring-inset ring-white/10 " +
          "hover:from-primary/95 hover:to-primary/85 " +
          "hover:shadow-[0_4px_14px_-2px_hsl(var(--primary)/0.5),0_2px_6px_-2px_hsl(var(--primary)/0.3)] " +
          "before:content-[''] before:absolute before:inset-0 before:-z-0 before:bg-white/15 " +
          "before:origin-right before:scale-x-0 before:transition-transform before:duration-300 hover:before:scale-x-100",

        destructive:
          "relative overflow-hidden bg-gradient-to-b from-destructive to-destructive/90 text-destructive-foreground " +
          "shadow-[0_1px_2px_0_rgb(0_0_0_/_0.05),0_2px_6px_-2px_hsl(var(--destructive)/0.3)] " +
          "ring-1 ring-inset ring-white/10 " +
          "hover:from-destructive/95 hover:to-destructive/85 " +
          "hover:shadow-[0_4px_14px_-2px_hsl(var(--destructive)/0.5)] " +
          "before:content-[''] before:absolute before:inset-0 before:-z-0 before:bg-white/15 " +
          "before:origin-right before:scale-x-0 before:transition-transform before:duration-300 hover:before:scale-x-100",

        outline:
          "border border-input bg-background text-foreground shadow-sm " +
          "hover:border-primary/50 hover:bg-primary/5 hover:text-primary hover:shadow-md",

        secondary:
          "bg-secondary text-secondary-foreground shadow-sm " +
          "hover:bg-secondary/80 hover:shadow-md",

        ghost: "text-foreground hover:bg-muted hover:text-foreground",

        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        default: "h-10 px-4 text-sm",
        lg: "h-11 px-6 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };