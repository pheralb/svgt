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

  import type { PageProps } from "./$types";
  import type { ResizableStorage } from "@ui-sdk/svelte/resizable";

  let { data }: PageProps = $props();

  setPlayground(new Playground());

  const wide = new MediaQuery("min-width: 64rem", true);

  const cookieStorage: ResizableStorage = {
    getItem: (key) => {
      const value = document.cookie
        .split("; ")
        .find((entry) => entry.startsWith(`${key}=`))
        ?.slice(key.length + 1);
      return value === undefined ? null : decodeURIComponent(value);
    },
    setItem: (key, value) => {
      document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
    },
  };
</script>

<svelte:head>
  <title>{globals.appTitle} - {globals.appSubtitle}</title>
  <meta name="description" content={globals.appDescription} />
</svelte:head>

<Resizable.Root
  autoSaveId="playground"
  storage={cookieStorage}
  orientation={wide.current ? "horizontal" : "vertical"}
  class="h-full"
>
  <Resizable.Panel
    id="playground-input"
    defaultSize={data.layout.input}
    minSize={25}
    class="min-h-0 min-w-0 overflow-hidden"
  >
    <SvgInput />
  </Resizable.Panel>
  <Resizable.Handle aria-label="Resize editors" />
  <Resizable.Panel
    id="playground-output"
    defaultSize={data.layout.output}
    minSize={25}
    class="min-h-0 min-w-0 overflow-hidden"
  >
    <ComponentOutput />
  </Resizable.Panel>
</Resizable.Root>
