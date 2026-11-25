<script lang="ts">
  import { globals } from "@/globals";
  import { MediaQuery } from "svelte/reactivity";

  import {
    Playground,
    setPlayground,
  } from "@/components/playground/playground.svelte";
  import * as Resizable from "@/components/ui/resizable";
  import SvgInput from "@/components/playground/svg-input.svelte";
  import ComponentOutput from "@/components/playground/component-output.svelte";

  setPlayground(new Playground());

  const wide = new MediaQuery("min-width: 64rem", true);
</script>

<svelte:head>
  <title>{globals.appTitle} - {globals.appSubtitle}</title>
  <meta name="description" content={globals.appDescription} />
</svelte:head>

<Resizable.Root
  autoSaveId="playground"
  orientation={wide.current ? "horizontal" : "vertical"}
  class="h-full"
>
  <Resizable.Panel
    id="playground-input"
    defaultSize={50}
    minSize={25}
    class="min-h-0 min-w-0 overflow-hidden"
  >
    <SvgInput />
  </Resizable.Panel>
  <Resizable.Handle aria-label="Resize editors" />
  <Resizable.Panel
    id="playground-output"
    defaultSize={50}
    minSize={25}
    class="min-h-0 min-w-0 overflow-hidden"
  >
    <ComponentOutput />
  </Resizable.Panel>
</Resizable.Root>
