<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DialogContent } from "@ui-sdk/svelte/dialog";

  let { class: className, ...rest }: ComponentProps<typeof DialogContent> =
    $props();
</script>

<DialogContent
  class={cn(
    "fixed inset-x-0 top-[12dvh] z-50 mx-auto w-[calc(100%-2rem)] sm:max-w-md",
    "max-h-[calc(88dvh-1rem)] overflow-y-auto overscroll-contain",
    "flex flex-col gap-4 rounded-xl bg-white p-5 text-sm text-neutral-950 outline-none",
    "shadow-[0_16px_48px_-8px_rgb(0_0_0/0.25)] dark:bg-neutral-950 dark:text-neutral-50 dark:shadow-none dark:ring-1 dark:ring-white/10",
    "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
    "data-starting-style:scale-[0.97] data-starting-style:opacity-0",
    "data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-150",
    "motion-reduce:transition-opacity",
    className,
  )}
  {...rest}
/>
