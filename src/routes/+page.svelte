<script lang="ts">
  import { globals } from "@/globals";
  import { MediaQuery } from "svelte/reactivity";
  import { cn } from "@/utils/cn";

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

  const PLAYGROUND_SPLIT =
    "(width >= 64rem) or ((width >= 40rem) and (height < 30rem))";
  const wide = new MediaQuery(PLAYGROUND_SPLIT, true);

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
  class={["h-full max-md:short:h-dvh", "split:flex-row! stack:flex-col!"]}
>
  <Resizable.Panel
    id="playground-input"
    defaultSize={data.layout.input}
    minSize={25}
    class="min-h-0 min-w-0 overflow-hidden"
  >
    <SvgInput />
  </Resizable.Panel>
  <Resizable.Handle
    aria-label="Resize editors"
    class="split:h-auto! split:w-px! stack:h-px! stack:w-full!"
  >
    <span
      aria-hidden="true"
      class={cn(
        "pointer-events-none absolute top-1/2 left-1/2 hidden h-1 w-10 -translate-1/2 rounded-full",
        "bg-neutral-300 dark:bg-neutral-700 stack:block",
      )}
    ></span>
  </Resizable.Handle>
  <Resizable.Panel
    id="playground-output"
    defaultSize={data.layout.output}
    minSize={25}
    class="min-h-0 min-w-0 overflow-hidden"
  >
    <ComponentOutput />
  </Resizable.Panel>
</Resizable.Root>
