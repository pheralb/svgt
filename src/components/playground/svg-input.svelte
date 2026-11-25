<script lang="ts">
  import FileCodeIcon from "@lucide/svelte/icons/file-code";
  import { CodeBlock } from "@/components/ui/code-block";

  import SvgOptions from "@/components/playground/svg-options.svelte";
  import PanelHeader from "@/components/playground/panel-header.svelte";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();
</script>

<section aria-label="SVG input" class="flex h-full min-w-0 flex-col">
  <PanelHeader>
    <h2 class="flex items-center gap-2 text-sm font-medium">
      <FileCodeIcon class="size-4 text-neutral-500" aria-hidden="true" />
      input.svg
    </h2>
    <img
      src={playground.preview}
      alt="Preview"
      class="size-8 rounded-lg border border-neutral-200 bg-neutral-50 p-1.5"
    />
  </PanelHeader>

  <CodeBlock
    aria-label="SVG source"
    lang="svg"
    readonly={false}
    code={playground.svgInput}
    onValueChange={(value: string) => playground.setSvg(value)}
    class="min-h-0 flex-1"
  />

  <SvgOptions />
</section>
