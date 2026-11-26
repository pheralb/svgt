<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DialogTitle } from "@ui-sdk/svelte/dialog";

  let { class: className, ...rest }: ComponentProps<typeof DialogTitle> =
    $props();
</script>

<DialogTitle
  data-slot="dialog-title"
  class={cn(
    "text-base leading-none font-medium text-neutral-950 dark:text-neutral-50",
    className,
  )}
  {...rest}
/>
