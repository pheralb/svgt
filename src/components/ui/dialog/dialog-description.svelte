<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DialogDescription } from "@ui-sdk/svelte/dialog";

  let { class: className, ...rest }: ComponentProps<typeof DialogDescription> =
    $props();
</script>

<DialogDescription
  class={cn("text-[0.8rem] text-neutral-600 dark:text-neutral-400", className)}
  {...rest}
/>
