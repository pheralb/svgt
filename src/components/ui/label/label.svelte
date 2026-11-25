<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { Label } from "@ui-sdk/svelte/label";

  import { cn } from "@/utils/cn";

  let { class: className, ...rest }: ComponentProps<typeof Label> = $props();
</script>

<Label
  class={cn(
    "text-sm leading-none font-medium text-neutral-900 select-none dark:text-neutral-50",
    className,
  )}
  {...rest}
/>
