<script lang="ts">
  import { transform, type Framework } from "@svgt/core";
  import {
    validate,
    type DiagnosticCategory,
    type Validation,
  } from "@svgt/validator";

  import { Debounced } from "@/utils/debounced.svelte";
  import { version as svgtVersion } from "@svgt/core/package.json";

  const FRAMEWORKS: { id: Framework; label: string; extension: string }[] = [
    { id: "react", label: "React", extension: "tsx" },
    { id: "svelte", label: "Svelte", extension: "svelte" },
    { id: "vue", label: "Vue", extension: "vue" },
    { id: "angular", label: "Angular", extension: "ts" },
    { id: "astro", label: "Astro", extension: "astro" },
    { id: "web-components", label: "Web Components", extension: "ts" },
  ];

  const CATEGORY_COLORS: Record<DiagnosticCategory, string> = {
    error: "text-red-600",
    warning: "text-amber-600",
    suggestion: "text-sky-700",
    message: "text-neutral-600",
  };

  const INITIAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m12 19-7-7 7-7" />
  <path d="M19 12H5" />
</svg>`;
  const INITIAL_NAME = "ArrowLeft";

  // Text inputs update on every keystroke; conversion and validation
  // follow their debounced values.
  let svgInput = $state(INITIAL_SVG);
  let nameInput = $state(INITIAL_NAME);
  const svg = new Debounced(INITIAL_SVG);
  const name = new Debounced(INITIAL_NAME);

  let framework = $state<Framework>("react");
  let typescript = $state(true);
  let removeDimensions = $state(false);
  let copied = $state(false);

  const current = $derived(FRAMEWORKS.find((item) => item.id === framework)!);
  const typing = $derived(
    svgInput !== svg.current || nameInput !== name.current,
  );

  const result = $derived.by(() => {
    const start = performance.now();
    try {
      const code = transform(svg.current, framework, {
        typescript,
        output: { name: name.current, removeDimensions },
      });
      return { code, time: performance.now() - start };
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  });

  let validation = $state.raw<Validation | null | "checking">(null);
  /** Includes loading the compiler the first time it is used. */
  let validationTime = $state<number | null>(null);

  const formatTime = (ms: number) =>
    ms < 1
      ? `${ms.toFixed(2)} ms`
      : ms < 1000
        ? `${ms.toFixed(1)} ms`
        : `${(ms / 1000).toFixed(2)} s`;

  // Validation is async (compilers load lazily): sync it with the
  // generated code and ignore results from stale inputs.
  $effect(() => {
    const code = result.code;
    if (!code) {
      validation = null;
      return;
    }
    let stale = false;
    validation = "checking";
    validationTime = null;
    const start = performance.now();
    validate(code, framework, typescript)
      .then((value) => {
        if (stale) return;
        validation = value;
        validationTime = performance.now() - start;
      })
      .catch((error: unknown) => {
        if (stale) return;
        validationTime = performance.now() - start;
        validation = {
          validator: "playground",
          tools: [],
          valid: false,
          diagnostics: [
            {
              message: error instanceof Error ? error.message : String(error),
              category: "error",
            },
          ],
        };
      });
    return () => {
      stale = true;
    };
  });

  // `<img>` only renders SVGs that declare the SVG namespace:
  const preview = $derived.by(() => {
    const source = /<svg[^>]*\sxmlns=/.test(svg.current)
      ? svg.current
      : svg.current.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  });

  const filename = $derived.by(() => {
    const base = name.current || "SvgIcon";
    if (framework === "react" && !typescript) return `${base}.jsx`;
    if (framework === "web-components" && !typescript) return `${base}.js`;
    if (framework === "angular") {
      const kebab = base.replace(/([a-z\d])([A-Z])/g, "$1-$2").toLowerCase();
      return `${kebab}.component.ts`;
    }
    return `${base}.${current.extension}`;
  });

  const copy = async () => {
    if (!result.code) return;
    await navigator.clipboard.writeText(result.code);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  };
</script>

<main
  class="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 p-6 text-neutral-900"
>
  <header class="flex items-baseline justify-between">
    <h1 class="text-2xl font-semibold">svgt</h1>
    <p class="text-sm text-neutral-500">
      SVG → React, Svelte, Vue, Angular, Astro & Web Components
    </p>
  </header>

  <div class="flex flex-wrap items-center gap-4 text-sm">
    <label class="flex items-center gap-2">
      Name
      <input
        bind:value={
          () => nameInput,
          (value: string) => {
            nameInput = value;
            name.set(value);
          }
        }
        onblur={() => name.flush(nameInput)}
        class="rounded-md border border-neutral-300 px-2 py-1"
        placeholder="SvgIcon"
      />
    </label>
    <label class="flex items-center gap-2">
      <input type="checkbox" bind:checked={typescript} />
      TypeScript
    </label>
    <label class="flex items-center gap-2">
      <input type="checkbox" bind:checked={removeDimensions} />
      Remove width/height
    </label>
  </div>

  <div class="grid flex-1 gap-6 md:grid-cols-2">
    <section class="flex flex-col gap-2">
      <div class="flex items-center justify-between">
        <h2 class="font-medium">SVG</h2>
        <img
          src={preview}
          alt="Preview"
          class="size-8 rounded border border-neutral-200 p-1"
        />
      </div>
      <textarea
        bind:value={
          () => svgInput,
          (value: string) => {
            svgInput = value;
            svg.set(value);
          }
        }
        spellcheck="false"
        class="min-h-96 flex-1 resize-none rounded-lg border border-neutral-300 p-3 font-mono text-xs"
      ></textarea>
    </section>

    <section class="flex min-w-0 flex-col gap-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex gap-1" role="tablist">
          {#each FRAMEWORKS as item (item.id)}
            <button
              role="tab"
              aria-selected={framework === item.id}
              onclick={() => (framework = item.id)}
              class={[
                "rounded-md px-3 py-1 text-sm",
                framework === item.id
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:bg-neutral-100",
              ]}
            >
              {item.label}
            </button>
          {/each}
        </div>
        <button
          onclick={copy}
          disabled={!result.code}
          class="rounded-md border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 disabled:opacity-50"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      <div
        class="flex min-h-96 flex-1 flex-col overflow-hidden rounded-lg border border-neutral-300"
      >
        <div
          class="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-3 py-1.5 font-mono text-xs text-neutral-500"
        >
          <span>{filename}</span>
          {#if typing || validation === "checking"}
            <span>Checking…</span>
          {:else if validation}
            <span
              class={validation.valid ? "text-green-700" : "text-red-600"}
              title="Validated with {validation.validator}"
            >
              {validation.valid ? "✓ Valid" : "✗ Invalid"} · {validation.validator}
            </span>
          {:else if result.code}
            <span>Not validated</span>
          {/if}
        </div>
        {#if result.error}
          <p class="p-3 font-mono text-xs text-red-600">{result.error}</p>
        {:else}
          <pre
            class="flex-1 overflow-auto p-3 font-mono text-xs">{result.code}</pre>
        {/if}
        <div
          class="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 bg-neutral-50 px-3 py-1.5 font-mono text-xs text-neutral-500"
        >
          {#if result.time !== undefined}
            <span title="Time taken by transform() from @svgt/core">
              Converted in {formatTime(result.time)}
              <span class="opacity-70">· @svgt/core {svgtVersion}</span>
            </span>
          {/if}
          {#if typing || validation === "checking"}
            <span>Validating…</span>
          {:else if validation && validationTime !== null}
            <span
              title="Includes loading the compiler the first time it is used"
            >
              Validated in {formatTime(validationTime)}
              {#if validation.tools.length}
                <span class="opacity-70">
                  · {validation.tools
                    .map(({ name, version }) => `${name} ${version}`)
                    .join(" + ")}
                </span>
              {/if}
            </span>
          {/if}
        </div>
        {#if validation && validation !== "checking" && validation.diagnostics.length}
          <ul
            class="max-h-40 space-y-1 overflow-auto border-t border-neutral-200 p-3 font-mono text-xs"
          >
            {#each validation.diagnostics as diagnostic, index (index)}
              <li class={["flex gap-2", CATEGORY_COLORS[diagnostic.category]]}>
                {#if diagnostic.line !== undefined}
                  <span class="shrink-0 opacity-70">
                    {diagnostic.line}:{diagnostic.column ?? 1}
                  </span>
                {/if}
                {#if diagnostic.code}
                  <span class="shrink-0 opacity-70">{diagnostic.code}</span>
                {/if}
                <span class="whitespace-pre-wrap">{diagnostic.message}</span>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </section>
  </div>
</main>
