<script lang="ts">
  import { Button } from "@/components/ui/button";
  import * as Tooltip from "@/components/ui/tooltip";

  import DownloadIcon from "@lucide/svelte/icons/download";

  interface Props {
    iconSize?: number;
    value: string | undefined;
    filename: string;
  }

  let { value, filename, iconSize }: Props = $props();

  const download = () => {
    if (!value) return;
    const url = URL.createObjectURL(
      new Blob([value], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };
</script>

<Tooltip.Root>
  <Tooltip.Trigger>
    {#snippet render({ props })}
      <Button
        {...props}
        variant="ghost"
        size="icon-sm"
        aria-label="Download {filename}"
        disabled={!value}
        onclick={download}
      >
        <DownloadIcon aria-hidden="true" size={iconSize} />
      </Button>
    {/snippet}
  </Tooltip.Trigger>
  <Tooltip.Content>Download {filename}</Tooltip.Content>
</Tooltip.Root>
