<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DialogTitle } from "@ui-sdk/svelte/dialog";

  let { class: className, ...rest }: ComponentProps<typeof DialogTitle> =
    $props();
</script>

<DialogTitle
  class={cn(
    "text-[0.95rem] leading-snug font-medium text-balance text-neutral-950 dark:text-neutral-50",
    className,
  )}
  {...rest}
/>
