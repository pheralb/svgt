<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { SelectContent } from "@ui-sdk/svelte/select";

  import { cn } from "@/utils/cn";

  let {
    class: className,
    sideOffset = 4,
    ...rest
  }: ComponentProps<typeof SelectContent> = $props();
</script>

<SelectContent
  {sideOffset}
  class={cn(
    "z-50 max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg border border-neutral-200 bg-white p-1 text-sm text-neutral-950 shadow-md transition-[opacity,scale] duration-150 ease-out outline-none data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:transition-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50",
    className,
  )}
  {...rest}
/>
