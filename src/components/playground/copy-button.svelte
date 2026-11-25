<script lang="ts">
  import { Button } from "@/components/ui/button";
  import * as Tooltip from "@/components/ui/tooltip";

  import CopyIcon from "@lucide/svelte/icons/copy";
  import CheckIcon from "@lucide/svelte/icons/check";

  interface Props {
    iconSize?: number;
    value: string | undefined;
  }

  let { value, iconSize }: Props = $props();

  let copied = $state(false);

  const copy = async () => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  };
</script>

<Tooltip.Root closeOnPress={false}>
  <Tooltip.Trigger>
    {#snippet render({ props })}
      <Button
        {...props}
        variant="ghost"
        size="icon-sm"
        disabled={!value}
        onclick={copy}
      >
        {#if copied}
          <CheckIcon aria-hidden="true" size={iconSize} />
        {:else}
          <CopyIcon aria-hidden="true" size={iconSize} />
        {/if}
      </Button>
    {/snippet}
  </Tooltip.Trigger>
  <Tooltip.Content>{copied ? "Copied" : "Copy code"}</Tooltip.Content>
</Tooltip.Root>
