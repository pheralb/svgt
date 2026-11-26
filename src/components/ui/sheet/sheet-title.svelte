<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DrawerTitle } from "@ui-sdk/svelte/drawer";

  let { class: className, ...rest }: ComponentProps<typeof DrawerTitle> =
    $props();
</script>

<DrawerTitle
  data-slot="sheet-title"
  class={cn("font-medium text-neutral-950 dark:text-neutral-50", className)}
  {...rest}
/>
