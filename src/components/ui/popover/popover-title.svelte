<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { PopoverTitle } from "@ui-sdk/svelte/popover";

  import { cn } from "@/utils/cn";

  let { class: className, ...rest }: ComponentProps<typeof PopoverTitle> =
    $props();
</script>

<PopoverTitle
  class={cn(
    "text-sm font-medium text-neutral-950 dark:text-neutral-50",
    className,
  )}
  {...rest}
/>
