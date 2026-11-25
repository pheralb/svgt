<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { TooltipContent } from "@ui-sdk/svelte/tooltip";

  import { cn } from "@/utils/cn";

  let {
    class: className,
    sideOffset = 8,
    ...rest
  }: ComponentProps<typeof TooltipContent> = $props();
</script>

<TooltipContent
  {sideOffset}
  class={cn(
    "z-50 w-fit origin-(--transform-origin) rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-balance text-neutral-50 transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-neutral-800 dark:text-neutral-50 dark:border dark:border-neutral-700",
    className,
  )}
  {...rest}
/>
