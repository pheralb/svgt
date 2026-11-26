<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  import { cn } from "@/utils/cn";
  import { Button } from "@/components/ui/button";
  import { DrawerClose } from "@ui-sdk/svelte/drawer";

  import XIcon from "@lucide/svelte/icons/x";

  type Props = HTMLAttributes<HTMLDivElement> & {
    showCloseButton?: boolean;
  };

  let {
    class: className,
    children,
    showCloseButton = true,
    ...rest
  }: Props = $props();
</script>

<div
  data-slot="sheet-header"
  class={cn(
    "flex h-12 shrink-0 items-center gap-2 border-b border-neutral-200 pr-3 pl-5 dark:border-neutral-800",
    className,
  )}
  {...rest}
>
  {@render children?.()}
  {#if showCloseButton}
    <DrawerClose aria-label="Close">
      {#snippet render({ props })}
        <Button
          {...props}
          data-slot="sheet-close"
          variant="ghost"
          size="icon-sm"
          class="ml-auto"
        >
          <XIcon aria-hidden="true" size={16} />
        </Button>
      {/snippet}
    </DrawerClose>
  {/if}
</div>
