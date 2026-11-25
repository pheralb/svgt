<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { TabsTab } from "@ui-sdk/svelte/tabs";

  import { cn } from "@/utils/cn";

  let { class: className, ...rest }: ComponentProps<typeof TabsTab> = $props();
</script>

<TabsTab
  class={cn(
    "inline-flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-neutral-600 transition-[color,background-color,box-shadow] outline-none hover:text-neutral-950 focus-visible:ring-3 focus-visible:ring-neutral-400/50 data-disabled:pointer-events-none data-disabled:opacity-50 data-selected:bg-white data-selected:text-neutral-950 data-selected:shadow-sm dark:text-neutral-400 dark:hover:text-neutral-50 dark:data-selected:bg-neutral-950 dark:data-selected:text-neutral-50",
    className,
  )}
  {...rest}
/>
