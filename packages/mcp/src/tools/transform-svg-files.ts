import type { InferSchema, ToolExtraArguments, ToolMetadata } from "xmcp";

import { z } from "zod";

import {
  basename,
  collectSvgFiles,
  display,
  ensureDir,
  exists,
  join,
  readSvg,
  resolve,
  writeComponent,
} from "../functions/node";

import {
  componentSchema,
  createRenderer,
  errorMessage,
  FRAMEWORK_LIST,
  toolError,
} from "../functions/options";
import { writesFiles } from "../functions/annotations";

const MAX_INLINE = 20;

export const schema = {
  paths: z
    .array(z.string().min(1))
    .min(1)
    .describe(
      "SVG files or folders to convert. Folders are searched recursively, skipping node_modules, dist, build and hidden folders. Relative paths resolve against the server's working directory; prefer absolute paths.",
    ),
  outDir: z
    .string()
    .optional()
    .describe(
      "Folder to write the components to, created if missing. Omit it to return the components without writing anything.",
    ),
  name: z
    .string()
    .optional()
    .describe(
      "Component name for a single input file, converted to PascalCase. Defaults to the file name.",
    ),
  force: z
    .boolean()
    .optional()
    .describe(
      "Overwrite components that already exist in outDir. Defaults to false, which skips them.",
    ),
  ...componentSchema,
};

export const metadata: ToolMetadata = {
  name: "transform-svg-files",
  description: `Transform .svg files on disk into components for ${FRAMEWORK_LIST}. Writes them to outDir, or returns the code if it is omitted. STDIO only.`,
  annotations: writesFiles("Transform SVG files into components"),
};

export default async function transformSvgFiles(
  {
    paths,
    outDir,
    name,
    force = false,
    ...options
  }: InferSchema<typeof schema>,
  extra: ToolExtraArguments,
) {
  if (extra.requestInfo) {
    return toolError(
      "transform-svg-files only works over STDIO: this server is running over HTTP and cannot access the user's files. Use transform-svg with the SVG markup instead.",
    );
  }

  let files: string[];
  try {
    files = await collectSvgFiles(paths);
  } catch (error) {
    return toolError(errorMessage(error));
  }
  if (files.length === 0) return toolError("No .svg files found.");
  if (name && files.length > 1) {
    return toolError(
      `name can only be used with a single input file, got ${files.length}.`,
    );
  }
  if (!outDir && files.length > MAX_INLINE) {
    return toolError(
      `Found ${files.length} .svg files. Set outDir to write them to disk, or pass at most ${MAX_INLINE} files to get the code back.`,
    );
  }

  let renderer: ReturnType<typeof createRenderer>;
  try {
    renderer = createRenderer(options);
  } catch (error) {
    return toolError(errorMessage(error));
  }

  const out = outDir ? resolve(outDir) : undefined;
  if (out) {
    try {
      await ensureDir(out);
    } catch (error) {
      return toolError(
        `Could not create ${display(out)}: ${errorMessage(error)}`,
      );
    }
  }

  const lines: string[] = [];
  const blocks: string[] = [];
  const written = new Map<string, string>();
  let failed = 0;

  for (const file of files) {
    const source = display(file);
    const componentName = name ?? basename(file);
    const target = renderer.fileName(componentName);

    if (!out) {
      try {
        const code = renderer.render(await readSvg(file), componentName);
        blocks.push(
          `File: ${target} (from ${source})\n\n${renderer.fence(code)}`,
        );
      } catch (error) {
        blocks.push(`Failed ${source}: ${errorMessage(error)}`);
        failed++;
      }
      continue;
    }

    const outFile = join(out, target);
    const shown = display(outFile);
    const previous = written.get(outFile);
    if (previous) {
      lines.push(
        `Failed ${source}: same output file as ${previous} (${shown})`,
      );
      failed++;
      continue;
    }

    try {
      const code = renderer.render(await readSvg(file), componentName);
      const existed = await exists(outFile);
      if (existed && !force) {
        lines.push(
          `Skipped ${shown}: it already exists (set force to overwrite)`,
        );
        continue;
      }
      await writeComponent(outFile, code);
      written.set(outFile, source);
      lines.push(
        `${existed ? "Overwrote" : "Created"} ${shown} (from ${source})`,
      );
    } catch (error) {
      lines.push(`Failed ${source}: ${errorMessage(error)}`);
      failed++;
    }
  }

  const summary = out
    ? `${written.size} of ${files.length} components written to ${display(out)}`
    : `${files.length - failed} of ${files.length} components generated`;
  const text = [
    [summary, ...renderer.notes].join("\n"),
    ...(out ? [lines.join("\n")] : blocks),
  ].join("\n\n");

  if (failed === files.length) return toolError(text);
  return text;
}
