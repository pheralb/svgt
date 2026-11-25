import { tv, type VariantProps } from "tailwind-variants";

export const buttonVariants = tv({
  base: "inline-flex cursor-pointer shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-neutral-400/50 data-disabled:pointer-events-none data-disabled:opacity-50 dark:focus-visible:ring-neutral-500/50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  variants: {
    variant: {
      default:
        "bg-neutral-900 text-neutral-50 hover:bg-neutral-900/90 dark:bg-neutral-200 dark:text-neutral-900 dark:hover:bg-neutral-200/90",
      outline:
        "border border-neutral-200 bg-white shadow-xs hover:bg-neutral-100 dark:border-white/15 dark:bg-neutral-950 dark:hover:bg-neutral-800",
      ghost:
        "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50",
    },
    size: {
      default: "h-9 px-4",
      sm: "h-8 px-3",
      icon: "size-9",
      "icon-sm": "size-8",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];
export type ButtonSize = VariantProps<typeof buttonVariants>["size"];
