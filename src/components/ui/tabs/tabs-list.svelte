<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { TabsList } from "@ui-sdk/svelte/tabs";

  import { cn } from "@/utils/cn";

  let { class: className, ...rest }: ComponentProps<typeof TabsList> = $props();
</script>

<TabsList
  class={cn(
    "inline-flex h-9 w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-neutral-100 p-0.75 dark:bg-neutral-800",
    className,
  )}
  {...rest}
/>
