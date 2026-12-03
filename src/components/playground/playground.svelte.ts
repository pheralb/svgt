import {
  transform,
  type ExpandProps,
  type ExportType,
  type PreTransform,
  type SvgProps,
} from "@svgt/core";

import { createContext, untrack } from "svelte";
import { Debounced } from "@/utils/debounced.svelte";
import {
  playgroundSettings,
  playgroundSvg,
  type PlaygroundSettings,
  type PlaygroundState,
} from "@/components/playground/persisted";

import { fileName, FRAMEWORKS, type Framework } from "@svgt/core/frameworks";
import { validate, type ToolVersion, type Validation } from "@svgt/validator";

const INITIAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
</svg>`;
const INITIAL_NAME = "House";

const MAX_FILE_SIZE = 1024 * 1024;

export const isSvgFile = (file: File) =>
  file.type === "image/svg+xml" || /\.svg$/i.test(file.name);

export const formatTime = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;

const loadOptimizer = async (): Promise<PreTransform> => {
  const { optimize } = await import("svgo/browser");
  let input: string | undefined;
  let output = "";
  return (svg) => {
    if (svg !== input) {
      output = optimize(svg, {
        multipass: true,
        plugins: ["preset-default"],
      }).data;
      input = svg;
    }
    return output;
  };
};

export interface SvgPropRow {
  id: number;
  name: string;
  value: string;
}

type Result =
  | { code: string; time: number; error?: undefined }
  | { code?: undefined; time?: undefined; error: string };

export class Playground {
  svgInput = $state("");
  nameInput = $state("");
  readonly svg = new Debounced(INITIAL_SVG);
  readonly name = new Debounced(INITIAL_NAME, 1000);

  framework = $state<Framework>("react");
  typescript = $state(true);
  dimensions = $state(true);
  svgProps = $state<SvgPropRow[]>([]);
  expandProps = $state<ExpandProps>("end");
  exportType = $state<ExportType>("default");

  optimize = $state(false);
  loadingOptimizer = $state(false);
  showOptimized = $state(false);
  #optimizer = $state.raw<PreTransform | null>(null);
  validation = $state.raw<Validation | null | "checking">(null);
  validationTime = $state<number | null>(null);
  tools = $state.raw<ToolVersion[]>([]);

  readonly #svgProps = new Debounced<SvgProps>({});

  readonly typescriptOption = $derived(
    FRAMEWORKS[this.framework].typescriptOption,
  );

  readonly expandPropsOption = $derived(
    FRAMEWORKS[this.framework].expandPropsOption,
  );

  readonly exportTypeOption = $derived(
    FRAMEWORKS[this.framework].exportTypeOption,
  );

  readonly typescriptShown = $derived(
    this.typescriptOption ? this.typescript : this.framework === "angular",
  );

  readonly svgPropsOption: SvgProps = $derived(
    Object.fromEntries(
      this.svgProps
        .filter((row) => row.name.trim())
        .map((row) => [row.name.trim(), row.value === "" ? null : row.value]),
    ),
  );

  readonly typing = $derived(
    this.svgInput !== this.svg.current ||
      this.nameInput !== this.name.current ||
      JSON.stringify(this.svgPropsOption) !==
        JSON.stringify(this.#svgProps.current),
  );

  readonly result: Result = $derived.by(() => {
    const start = performance.now();
    try {
      const code = transform(this.svg.current, this.framework, {
        typescript: this.typescript,
        output: {
          name: this.name.current,
          dimensions: this.dimensions,
          svgProps: this.#svgProps.current,
          expandProps: this.expandProps,
          exportType: this.exportType,
        },
        preTransform: this.optimize
          ? (this.#optimizer ?? undefined)
          : undefined,
      });
      return { code, time: performance.now() - start };
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  });

  readonly checking = $derived(this.typing || this.validation === "checking");
  readonly validated = $derived(
    this.validation && this.validation !== "checking" ? this.validation : null,
  );

  readonly optimizedSvg = $derived.by(() => {
    if (!this.optimize || !this.#optimizer) return null;
    try {
      return this.#optimizer(this.svg.current);
    } catch {
      return null;
    }
  });

  readonly filename = $derived(
    fileName(this.framework, this.name.current, this.typescript),
  );

  readonly outputLang = $derived(
    this.framework === "angular"
      ? "angular-ts"
      : this.filename.slice(this.filename.lastIndexOf(".") + 1),
  );

  constructor(initial?: PlaygroundState) {
    const { settings = {}, svg = null } = initial ?? {};
    this.#applySettings(settings);
    this.#svgProps.flush(this.svgPropsOption);
    const saved = svg ?? { svg: INITIAL_SVG, name: INITIAL_NAME };
    this.#restoreSvg(saved.svg, saved.name);

    // Browser only, after hydration: restore what the server couldn't read.
    $effect(() => {
      untrack(() => {
        if (!svg) {
          const local = playgroundSvg.read();
          if (local) this.#restoreSvg(local.svg, local.name);
        }
        if (this.optimize && !this.#optimizer) {
          const showOptimized = this.showOptimized;
          void this.#loadOptimizer().then(
            () => (this.showOptimized = showOptimized),
            () => (this.optimize = false),
          );
        }
      });
    });

    $effect(() => {
      playgroundSettings.write(this.settings);
    });

    $effect(() => {
      const props = this.svgPropsOption;
      untrack(() => {
        const unchanged =
          JSON.stringify(props) === JSON.stringify(this.#svgProps.current);
        if (unchanged) this.#svgProps.flush(this.#svgProps.current);
        else this.#svgProps.set(props);
      });
    });

    $effect(() => {
      playgroundSvg.write({ svg: this.svg.current, name: this.name.current });
    });

    $effect(() => {
      const code = this.result.code;
      const { framework, typescript } = this;
      if (!code) {
        this.validation = null;
        return;
      }
      let stale = false;
      this.validation = "checking";
      this.validationTime = null;
      const start = performance.now();
      validate(code, framework, typescript)
        .then((value) => {
          if (stale) return;
          this.validation = value;
          if (value.tools.length) this.tools = value.tools;
          this.validationTime = performance.now() - start;
        })
        .catch((error: unknown) => {
          if (stale) return;
          this.validationTime = performance.now() - start;
          this.validation = {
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
  }

  #nextSvgPropId = 0;

  get settings(): PlaygroundSettings {
    return {
      framework: this.framework,
      typescript: this.typescript,
      dimensions: this.dimensions,
      optimize: this.optimize,
      showOptimized: this.showOptimized,
      expandProps: this.expandProps,
      exportType: this.exportType,
      svgProps: this.svgProps.map((row) => [row.name, row.value]),
    };
  }

  #applySettings(settings: PlaygroundSettings) {
    this.framework = settings.framework ?? this.framework;
    this.typescript = settings.typescript ?? this.typescript;
    this.dimensions = settings.dimensions ?? this.dimensions;
    this.optimize = settings.optimize ?? this.optimize;
    this.showOptimized = settings.showOptimized ?? this.optimize;
    this.expandProps = settings.expandProps ?? this.expandProps;
    this.exportType = settings.exportType ?? this.exportType;
    this.svgProps = (settings.svgProps ?? []).map(([name, value]) => ({
      id: this.#nextSvgPropId++,
      name,
      value,
    }));
  }

  #restoreSvg(svg: string, name: string) {
    this.svgInput = svg;
    this.svg.flush(svg);
    this.nameInput = name;
    this.name.flush(name);
  }

  async #loadOptimizer() {
    this.loadingOptimizer = true;
    try {
      this.#optimizer = await loadOptimizer();
    } finally {
      this.loadingOptimizer = false;
    }
  }

  addSvgProp() {
    this.svgProps.push({ id: this.#nextSvgPropId++, name: "", value: "" });
  }

  removeSvgProp(id: number) {
    this.svgProps = this.svgProps.filter((row) => row.id !== id);
  }

  async setOptimize(value: boolean) {
    if (!value || this.#optimizer) {
      this.optimize = value;
      this.showOptimized = value;
      return;
    }
    await this.#loadOptimizer();
    this.optimize = true;
    this.showOptimized = true;
  }

  setSvg(value: string) {
    this.svgInput = value;
    this.svg.set(value);
  }

  setName(value: string) {
    this.nameInput = value;
    this.name.set(value);
  }

  clear() {
    this.svgInput = "";
    this.svg.flush("");
    this.nameInput = "";
    this.name.flush("");
  }

  async loadFile(file: File): Promise<string | null> {
    if (!isSvgFile(file)) return `"${file.name}" is not an SVG file.`;
    if (file.size > MAX_FILE_SIZE) return `"${file.name}" is larger than 1 MB.`;

    const svg = await file.text();
    if (!/<svg[\s>]/i.test(svg)) return `"${file.name}" has no <svg> element.`;

    this.loadSvg(svg, file.name);
    return null;
  }

  loadSvg(svg: string, source: string) {
    this.#restoreSvg(svg, fileName("react", source).replace(/\.tsx$/, ""));
  }
}

export const [getPlayground, setPlayground] = createContext<Playground>();
