import {
  transform,
  type ExpandProps,
  type ExportType,
  type PreTransform,
  type SvgProps,
} from "@svgt/core";

import { createContext } from "svelte";
import { Debounced } from "@/utils/debounced.svelte";

import { fileName, FRAMEWORKS, type Framework } from "@svgt/core/frameworks";
import { validate, type ToolVersion, type Validation } from "@svgt/validator";

const INITIAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m12 19-7-7 7-7" />
  <path d="M19 12H5" />
</svg>`;
const INITIAL_NAME = "ArrowLeft";

const MAX_FILE_SIZE = 1024 * 1024;

export const isSvgFile = (file: File) =>
  file.type === "image/svg+xml" || /\.svg$/i.test(file.name);

export const formatTime = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;

const toDataUrl = (svg: string) => {
  const source = /<svg[^>]*\sxmlns=/.test(svg)
    ? svg
    : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
};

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
  readonly name = new Debounced(INITIAL_NAME);

  framework = $state<Framework>("react");
  typescript = $state(true);
  dimensions = $state(true);
  svgProps = $state<SvgPropRow[]>([]);
  expandProps = $state<ExpandProps>("end");
  exportType = $state<ExportType>("default");

  optimize = $state(false);
  loadingOptimizer = $state(false);
  /** Whether the editor shows the optimized SVG. Turning SVGO on shows it. */
  showOptimized = $state(false);
  #optimizer = $state.raw<PreTransform | null>(null);
  validation = $state.raw<Validation | null | "checking">(null);
  validationTime = $state<number | null>(null);
  tools = $state.raw<ToolVersion[]>([]);

  readonly typing = $derived(
    this.svgInput !== this.svg.current || this.nameInput !== this.name.current,
  );

  readonly typescriptOption = $derived(
    FRAMEWORKS[this.framework].typescriptOption,
  );

  /** Vue, Angular and Web Components don't spread props, so `expandProps` changes nothing there. */
  readonly expandPropsOption = $derived(
    this.framework === "react" ||
      this.framework === "svelte" ||
      this.framework === "astro",
  );

  /** Only React and Web Components have a JavaScript export to choose. */
  readonly exportTypeOption = $derived(
    this.framework === "react" || this.framework === "web-components",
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

  readonly result: Result = $derived.by(() => {
    const start = performance.now();
    try {
      const code = transform(this.svg.current, this.framework, {
        typescript: this.typescript,
        output: {
          name: this.name.current,
          dimensions: this.dimensions,
          svgProps: this.svgPropsOption,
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

  readonly preview = $derived(toDataUrl(this.svg.current));
  readonly optimizedPreview = $derived(
    this.optimizedSvg === null ? null : toDataUrl(this.optimizedSvg),
  );

  readonly filename = $derived(
    fileName(this.framework, this.name.current, this.typescript),
  );

  readonly outputLang = $derived(
    this.framework === "angular"
      ? "angular-ts"
      : this.filename.slice(this.filename.lastIndexOf(".") + 1),
  );

  constructor() {
    this.svgInput = INITIAL_SVG;
    this.nameInput = INITIAL_NAME;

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
    this.loadingOptimizer = true;
    try {
      this.#optimizer = await loadOptimizer();
      this.optimize = true;
      this.showOptimized = true;
    } finally {
      this.loadingOptimizer = false;
    }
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
    const name = fileName("react", source).replace(/\.tsx$/, "");
    this.svgInput = svg;
    this.svg.flush(svg);
    this.nameInput = name;
    this.name.flush(name);
  }
}

export const [getPlayground, setPlayground] = createContext<Playground>();
