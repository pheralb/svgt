<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DrawerContent } from "@ui-sdk/svelte/drawer";

  let { class: className, ...rest }: ComponentProps<typeof DrawerContent> =
    $props();
</script>

<DrawerContent
  data-slot="sheet-content"
  class={cn(
    "my-2 flex h-[calc(100dvh-1rem)] w-[min(22rem,calc(100%-1rem))] flex-col overflow-hidden rounded-xl outline-none",
    "data-[side=left]:mr-auto data-[side=left]:ml-2 data-[side=right]:mr-2 data-[side=right]:ml-auto",
    "bg-neutral-50 text-sm text-neutral-950 shadow-xl ring-1 ring-neutral-200",
    "dark:bg-neutral-900 dark:text-neutral-50 dark:shadow-none dark:ring-1 dark:ring-white/10",
    className,
  )}
  {...rest}
/>
