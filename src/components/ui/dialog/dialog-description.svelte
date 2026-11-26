<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DialogDescription } from "@ui-sdk/svelte/dialog";

  let { class: className, ...rest }: ComponentProps<typeof DialogDescription> =
    $props();
</script>

<DialogDescription
  data-slot="dialog-description"
  class={cn(
    "text-sm text-neutral-600 dark:text-neutral-400",
    "*:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-neutral-950 dark:*:[a]:hover:text-neutral-50",
    className,
  )}
  {...rest}
/>
