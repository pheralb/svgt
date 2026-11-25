import { transform } from "svgt";

import { createContext } from "svelte";
import { Debounced } from "@/utils/debounced.svelte";

import { validate, type Validation } from "@svgt/validator";
import { fileName, FRAMEWORKS, type Framework } from "svgt/frameworks";

const INITIAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m12 19-7-7 7-7" />
  <path d="M19 12H5" />
</svg>`;
const INITIAL_NAME = "ArrowLeft";

export const formatTime = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;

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
  removeDimensions = $state(false);

  validation = $state.raw<Validation | null | "checking">(null);
  validationTime = $state<number | null>(null);

  readonly typing = $derived(
    this.svgInput !== this.svg.current || this.nameInput !== this.name.current,
  );

  readonly typescriptOption = $derived(
    FRAMEWORKS[this.framework].typescriptOption,
  );

  readonly typescriptShown = $derived(
    this.typescriptOption ? this.typescript : this.framework === "angular",
  );

  readonly result: Result = $derived.by(() => {
    const start = performance.now();
    try {
      const code = transform(this.svg.current, this.framework, {
        typescript: this.typescript,
        output: {
          name: this.name.current,
          removeDimensions: this.removeDimensions,
        },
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

  // `<img>` only renders SVGs that declare the SVG namespace:
  readonly preview = $derived.by(() => {
    const svg = this.svg.current;
    const source = /<svg[^>]*\sxmlns=/.test(svg)
      ? svg
      : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  });

  readonly filename = $derived(
    fileName(this.framework, this.name.current, this.typescript),
  );
  // Angular templates live in the component file; the rest follow the extension.
  readonly outputLang = $derived(
    this.framework === "angular"
      ? "angular-ts"
      : this.filename.slice(this.filename.lastIndexOf(".") + 1),
  );

  readonly optionsSummary = $derived(
    [
      fileName("react", this.name.current).replace(/\.tsx$/, ""),
      this.typescriptShown ? "TS" : "JS",
      this.removeDimensions ? "no size" : null,
    ]
      .filter(Boolean)
      .join(" · "),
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

  setSvg(value: string) {
    this.svgInput = value;
    this.svg.set(value);
  }

  setName(value: string) {
    this.nameInput = value;
    this.name.set(value);
  }
}

export const [getPlayground, setPlayground] = createContext<Playground>();
