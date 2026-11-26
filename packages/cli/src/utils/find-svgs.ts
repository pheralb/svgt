import { readdir } from "node:fs/promises";
import { extname, join } from "node:path";

const IGNORED_FOLDERS = new Set(["node_modules", "dist", "build"]);

const isSvg = (path: string): boolean => extname(path).toLowerCase() === ".svg";

const isIgnored = (folder: string): boolean =>
  folder.startsWith(".") || IGNORED_FOLDERS.has(folder);

export const findSvgs = async (folder: string): Promise<string[]> => {
  const files: string[] = [];
  const entries = await readdir(folder, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(folder, entry.name);
    if (entry.isDirectory() && !isIgnored(entry.name)) {
      files.push(...(await findSvgs(path)));
    } else if (entry.isFile() && isSvg(entry.name)) {
      files.push(path);
    }
  }
  return files.sort();
};
