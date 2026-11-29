import type { CliOptions } from "../types";

import { mkdir } from "node:fs/promises";
import { fileName } from "@svgt/core/frameworks";
import { join, relative, resolve } from "node:path";

import { colors, logger } from "../logger";
import { resolveSettings } from "../options";

import { getSources } from "../utils/sources";
import { createWriter } from "../utils/writer";

const display = (path: string): string => relative(process.cwd(), path) || ".";

const plural = (count: number, word: string): string =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

export const convert = async (
  inputs: string[],
  options: CliOptions,
): Promise<void> => {
  const { framework, typescript, render, details } = resolveSettings(options);
  const suffix = details.length
    ? ` ${colors.dim(`(${details.join(", ")})`)}`
    : "";
  const sources = await getSources(inputs, options.name);

  const outDir = resolve(options.out);
  await mkdir(outDir, { recursive: true });

  const write = createWriter(Boolean(options.force));
  const written = new Map<string, string>();
  let failed = 0;
  let skipped = 0;

  for (const source of sources) {
    const outFile = join(outDir, fileName(framework, source.name, typescript));
    const shown = display(outFile);

    const previous = written.get(outFile);
    if (previous) {
      logger.warn(`Skipped ${source.label}: same output as ${previous}`);
      failed++;
      continue;
    }

    try {
      const code = render(await source.read(), source.name);
      const result = await write(outFile, shown, code);
      if (result === "skipped") {
        skipped++;
        continue;
      }
      written.set(outFile, source.label);
      logger.success(
        `${result === "overwrote" ? "Overwrote" : "Created"} ${shown}${suffix}`,
      );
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
      `${plural(written.size, "component")} written to ${display(outDir)}` +
      (details.length ? ` (${details.join(", ")})` : "");
    if (failed) logger.warn(summary);
    else logger.info(summary);
  }

  if (failed) process.exitCode = 1;
};
