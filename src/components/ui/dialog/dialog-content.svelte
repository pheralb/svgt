<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { Button } from "@/components/ui/button";
  import { DialogClose, DialogContent } from "@ui-sdk/svelte/dialog";

  import XIcon from "@lucide/svelte/icons/x";

  type Props = ComponentProps<typeof DialogContent> & {
    showCloseButton?: boolean;
  };

  let {
    class: className,
    children: content,
    showCloseButton = true,
    ...rest
  }: Props = $props();
</script>

<DialogContent
  data-slot="dialog-content"
  class={cn(
    "fixed inset-x-0 top-[12dvh] z-50 mx-auto w-full max-w-[calc(100%-2rem)] sm:max-w-sm",
    "max-h-[calc(88dvh-1rem)] overflow-y-auto overscroll-contain",
    "flex flex-col gap-4 rounded-xl bg-white p-4 text-sm text-neutral-950 ring-1 ring-neutral-950/10 outline-none",
    "dark:bg-neutral-900 dark:text-neutral-50 dark:ring-white/10",
    "transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
    "data-starting-style:scale-95 data-starting-style:opacity-0",
    "data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-100",
    "motion-reduce:transition-opacity",
    className,
  )}
  {...rest}
>
  {#snippet children(state)}
    {@render content?.(state)}
    {#if showCloseButton}
      <DialogClose aria-label="Close">
        {#snippet render({ props })}
          <Button
            {...props}
            data-slot="dialog-close"
            variant="ghost"
            size="icon-sm"
            class="absolute top-2 right-2"
          >
            <XIcon aria-hidden="true" size={16} />
          </Button>
        {/snippet}
      </DialogClose>
    {/if}
  {/snippet}
</DialogContent>
