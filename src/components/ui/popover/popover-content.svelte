<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { PopoverContent } from "@ui-sdk/svelte/popover";

  import { cn } from "@/utils/cn";

  let {
    class: className,
    sideOffset = 8,
    collisionPadding = 8,
    ...rest
  }: ComponentProps<typeof PopoverContent> = $props();
</script>

<PopoverContent
  {sideOffset}
  {collisionPadding}
  class={cn(
    "z-50 flex w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-2.5 rounded-lg border border-neutral-200 bg-white p-4 text-sm text-neutral-950 shadow-md outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/15 dark:bg-neutral-950 dark:text-neutral-50",
    className,
  )}
  {...rest}
/>
