<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  import { cn } from "@/utils/cn";
  import { Button } from "@/components/ui/button";
  import { DialogClose } from "@ui-sdk/svelte/dialog";

  type Props = HTMLAttributes<HTMLDivElement> & {
    showCloseButton?: boolean;
  };

  let {
    class: className,
    children,
    showCloseButton = false,
    ...rest
  }: Props = $props();
</script>

<div
  data-slot="dialog-footer"
  class={cn(
    "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t border-neutral-200 bg-neutral-50 p-4 sm:flex-row sm:justify-end",
    "dark:border-white/10 dark:bg-neutral-950/40",
    className,
  )}
  {...rest}
>
  {@render children?.()}
  {#if showCloseButton}
    <DialogClose>
      {#snippet render({ props })}
        <Button {...props} variant="outline">Close</Button>
      {/snippet}
    </DialogClose>
  {/if}
</div>
