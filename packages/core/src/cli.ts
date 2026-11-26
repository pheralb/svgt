#!/usr/bin/env node
/// <reference types="node" />

import { parseArgs } from "node:util";
import { basename, extname, join, relative, resolve } from "node:path";
import {
  access,
  readdir,
  readFile,
  stat,
  mkdir,
  writeFile,
} from "node:fs/promises";

import { logger } from "./logger";
import { version } from "../package.json";
import { toPascalCase } from "./utils/case";
import { isAttributeName } from "./customizers/svg-props";
import {
  transform,
  type ExpandProps,
  type ExportType,
  type SvgProps,
  type TransformOptions,
} from "./index";
import {
  FRAMEWORKS,
  FRAMEWORK_IDS,
  fileName,
  type Framework,
} from "./frameworks/index";

const HELP = `svgt v${version}
Transform SVG files into components.

Usage:
  svgt <files or folders...> --framework <framework> [options]
  cat icon.svg | svgt --framework <framework> [options]

Options:
  -f, --framework <name>   ${FRAMEWORK_IDS.join(", ")}
  -o, --out <folder>       Folder to write the components to.
                           Defaults to the current folder.
  -n, --name <name>        Component name (one input only).
                           Defaults to the file name in PascalCase.
      --js                 Output JavaScript instead of TypeScript.
      --no-dimensions      Remove width and height from the root <svg>.
      --svg-prop <a=value> Set an attribute on the root <svg>. Repeatable.
                           Without "=value", removes the attribute.
      --expand-props <pos> Where to spread the props on the root <svg>:
                           start, end or none. Defaults to end.
      --export-type <type> How to export the component: default or directly
                           (export const / export class). React and Web
                           Components only. Defaults to default.
      --force              Overwrite existing files without asking.
  -h, --help               Show this help.
  -v, --version            Show the version.

Examples:
  svgt arrow-left.svg -f react
  svgt icons/ -f svelte -o src/lib/icons
  svgt icon.svg -f react --svg-prop aria-hidden=true --svg-prop class
`;

const parseSvgProps = (entries: string[]): SvgProps | undefined => {
  if (entries.length === 0) return undefined;
  const props: SvgProps = {};
  for (const entry of entries) {
    const index = entry.indexOf("=");
    const name = (index === -1 ? entry : entry.slice(0, index)).trim();
    if (!isAttributeName(name))
      logger.fail(`Invalid --svg-prop "${entry}". Use name=value.`);
    props[name] = index === -1 ? null : entry.slice(index + 1);
  }
  return props;
};

const EXPAND_PROPS: Record<string, ExpandProps> = {
  start: "start",
  end: "end",
  none: false,
};

const parseExpandProps = (value: string | undefined): ExpandProps => {
  if (value === undefined) return "end";
  if (!Object.hasOwn(EXPAND_PROPS, value))
    logger.fail(`Invalid --expand-props "${value}". Use start, end or none.`);
  return EXPAND_PROPS[value]!;
};

const EXPORT_TYPES: readonly string[] = [
  "default",
  "directly",
] satisfies ExportType[];

const parseExportType = (value: string): ExportType => {
  if (!EXPORT_TYPES.includes(value))
    logger.fail(`Invalid --export-type "${value}". Use default or directly.`);
  return value as ExportType;
};

const isFramework = (value: string): value is Framework =>
  Object.hasOwn(FRAMEWORKS, value);

/** Expand folders into the .svg files they contain, recursively. */
const collectSvgFiles = async (inputs: string[]): Promise<string[]> => {
  const files: string[] = [];
  for (const input of inputs) {
    const info = await stat(input).catch(() =>
      logger.fail(`Not found: ${input}`),
    );
    if (info.isDirectory()) {
      const entries = await readdir(input, { recursive: true });
      files.push(
        ...entries
          .filter((entry) => extname(entry).toLowerCase() === ".svg")
          .sort()
          .map((entry) => join(input, entry)),
      );
    } else {
      files.push(input);
    }
  }
  return files;
};

/** An SVG to convert, read from a file or from stdin. */
interface Source {
  label: string;
  name: string;
  read: () => Promise<string>;
}

const readStdin = async (): Promise<string> => {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
};

const main = async (): Promise<void> => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      framework: { type: "string", short: "f" },
      out: { type: "string", short: "o" },
      name: { type: "string", short: "n" },
      js: { type: "boolean", default: false },
      "no-dimensions": { type: "boolean", default: false },
      "svg-prop": { type: "string", multiple: true, default: [] },
      "expand-props": { type: "string" },
      "export-type": { type: "string", default: "default" },
      force: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
      version: { type: "boolean", short: "v", default: false },
    },
  });

  if (values.help) return void process.stdout.write(HELP);
  if (values.version) return void console.log(version);

  const framework = values.framework;
  if (!framework)
    logger.fail("Missing --framework. Run svgt --help for usage.");
  if (!isFramework(framework)) {
    logger.fail(
      `Unknown framework "${framework}". Use one of: ${FRAMEWORK_IDS.join(", ")}`,
    );
  }
  const target = framework;

  const supportsJs = FRAMEWORKS[target].typescriptOption;
  if (values.js && !supportsJs)
    logger.fail(`--js has no effect with ${FRAMEWORKS[target].label}.`);
  const typescript = !values.js;

  const svgProps = parseSvgProps(values["svg-prop"]);
  const expandProps = parseExpandProps(values["expand-props"]);

  const exportType = parseExportType(values["export-type"]);
  if (
    exportType === "directly" &&
    target !== "react" &&
    target !== "web-components"
  )
    logger.fail(
      `--export-type has no effect with ${FRAMEWORKS[target].label}.`,
    );

  const render = (svg: string, name: string): string => {
    const options: TransformOptions = {
      output: {
        name,
        dimensions: !values["no-dimensions"],
        svgProps,
        expandProps,
        exportType,
      },
    };
    if (supportsJs) options.typescript = typescript;
    return transform(svg, target, options);
  };

  let sources: Source[];
  if (positionals.length === 0) {
    // No inputs: read a single SVG from stdin.
    if (process.stdin.isTTY) return void process.stdout.write(HELP);
    const svg = await readStdin();
    sources = [
      {
        label: "stdin",
        name: values.name ?? "SvgIcon",
        read: () => Promise.resolve(svg),
      },
    ];
  } else {
    const files = await collectSvgFiles(positionals);
    if (files.length === 0) logger.fail("No .svg files found.");
    if (values.name && files.length > 1) {
      logger.fail("--name can only be used with a single input.");
    }
    sources = files.map((file) => ({
      label: file,
      name: values.name ?? basename(file),
      read: () => readFile(file, "utf8"),
    }));
  }

  const outDir = resolve(values.out ?? ".");
  await mkdir(outDir, { recursive: true });

  // Asking needs a terminal; stdin is also busy when the SVG was piped in.
  const canAsk = Boolean(process.stdin.isTTY && process.stderr.isTTY);
  let overwriteAll = values.force;

  /** Whether an existing file may be replaced, asking when possible. */
  const mayOverwrite = async (path: string): Promise<boolean> => {
    if (overwriteAll) return true;
    if (!canAsk) {
      logger.warn(
        `Skipped ${path}: it already exists. Use --force to overwrite it.`,
      );
      return false;
    }
    const answer = await logger.ask(
      `${path} already exists. Overwrite it? (y)es, (n)o, (a)ll [n]`,
    );
    if (answer === "a" || answer === "all") overwriteAll = true;
    return overwriteAll || answer === "y" || answer === "yes";
  };

  const written = new Map<string, string>();
  let failed = 0;
  let skipped = 0;

  for (const source of sources) {
    const name = toPascalCase(source.name);
    const outFile = join(outDir, fileName(target, name, typescript));
    const shown = relative(process.cwd(), outFile) || outFile;

    const previous = written.get(outFile);
    if (previous) {
      logger.warn(`Skipped ${source.label}: same output as ${previous}`);
      failed++;
      continue;
    }

    try {
      const code = render(await source.read(), name);
      const exists = await access(outFile).then(
        () => true,
        () => false,
      );
      if (exists && !(await mayOverwrite(shown))) {
        skipped++;
        continue;
      }
      await writeFile(outFile, `${code}\n`);
      written.set(outFile, source.label);
      logger.success(`${exists ? "Overwrote" : "Created"} ${shown}`);
    } catch (error) {
      logger.error(error, source.label);
      failed++;
    }
  }

  if (sources.length > 1) {
    const details = [
      failed && `${failed} failed`,
      skipped && `${skipped} skipped`,
    ].filter(Boolean);
    const summary =
      `${written.size} component${written.size === 1 ? "" : "s"} written to ${relative(process.cwd(), outDir) || "."}` +
      (details.length ? ` (${details.join(", ")})` : "");
    if (failed) logger.warn(summary);
    else logger.info(summary);
  }
  if (failed) process.exitCode = 1;
};

main().catch(logger.fail);
