<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DrawerDescription } from "@ui-sdk/svelte/drawer";

  let { class: className, ...rest }: ComponentProps<typeof DrawerDescription> =
    $props();
</script>

<DrawerDescription
  data-slot="sheet-description"
  class={cn("text-[0.8rem] text-neutral-600 dark:text-neutral-400", className)}
  {...rest}
/>
