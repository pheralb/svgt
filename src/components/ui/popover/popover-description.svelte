<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { PopoverDescription } from "@ui-sdk/svelte/popover";

  import { cn } from "@/utils/cn";

  let {
    class: className,
    ...rest
  }: ComponentProps<typeof PopoverDescription> = $props();
</script>

<PopoverDescription
  class={cn("text-sm text-neutral-600 dark:text-neutral-400", className)}
  {...rest}
/>
