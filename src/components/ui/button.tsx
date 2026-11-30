import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: { default: "gold-button", secondary: "muted-button", outline: "border border-white/15 text-white/75 hover:border-gold/50", ghost: "text-white/70 hover:bg-white/[.06]", destructive: "bg-red-400/15 text-red-100 hover:bg-red-400/25" },
    size: { default: "h-10 px-4 py-2", sm: "h-9 rounded-lg px-3", lg: "h-12 rounded-xl px-6", icon: "h-10 w-10" }
  },
  defaultVariants: { variant: "default", size: "default" }
});

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean }
export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
