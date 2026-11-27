<script lang="ts">
  import type { ComponentProps } from "svelte";

  import {
    ScrollAreaScrollbar,
    ScrollAreaThumb,
  } from "@ui-sdk/svelte/scroll-area";
  import { cn } from "@/utils/cn";

  let {
    class: className,
    orientation = "vertical",
    ...rest
  }: ComponentProps<typeof ScrollAreaScrollbar> = $props();
</script>

<ScrollAreaScrollbar
  {orientation}
  class={cn(
    "z-20 flex p-px opacity-0 transition-opacity duration-150 data-visible:opacity-100 motion-reduce:transition-none",
    "data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:flex-col",
    "data-[orientation=vertical]:w-1.5",
    className,
  )}
  {...rest}
>
  <ScrollAreaThumb
    class="flex-1 rounded-full bg-neutral-400/60 hover:bg-neutral-500/70 dark:bg-neutral-500/50 dark:hover:bg-neutral-400/60"
  />
</ScrollAreaScrollbar>
