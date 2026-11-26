<script lang="ts">
  import SettingsIcon from "@lucide/svelte/icons/settings";

  import { Button } from "@/components/ui/button";
  import * as Sheet from "@/components/ui/sheet";
  import * as Tooltip from "@/components/ui/tooltip";

  import Typescript from "@/components/playground/svg-output-options/typescript.svelte";
  import Optimize from "@/components/playground/svg-output-options/optimize.svelte";
  import Dimensions from "@/components/playground/svg-output-options/dimensions.svelte";
  import SvgProps from "@/components/playground/svg-output-options/svg-props.svelte";
  import ExpandProps from "@/components/playground/svg-output-options/expand-props.svelte";
  import ExportType from "@/components/playground/svg-output-options/export-type.svelte";

  interface Props {
    iconSize?: number;
  }

  let { iconSize = 16 }: Props = $props();
</script>

<Sheet.Root modal={false} closeOnOutsidePress preventEdgeSwipe>
  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet render({ props })}
        <Sheet.Trigger {...props}>
          {#snippet render({ props: triggerProps })}
            <Button
              {...triggerProps}
              variant="ghost"
              size="icon-sm"
              aria-label="Options"
            >
              <SettingsIcon aria-hidden="true" size={iconSize} />
            </Button>
          {/snippet}
        </Sheet.Trigger>
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content>Options</Tooltip.Content>
  </Tooltip.Root>

  <Sheet.Content initialFocus="content">
    <Sheet.Header>
      <Sheet.Title>Options</Sheet.Title>
    </Sheet.Header>

    <div
      class="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 py-4"
    >
      <Sheet.Description>
        Changes apply to the output as you make them.
      </Sheet.Description>

      <Typescript />
      <Dimensions />
      <Optimize />
      <ExpandProps />
      <ExportType />
      <SvgProps />
    </div>
  </Sheet.Content>
</Sheet.Root>
