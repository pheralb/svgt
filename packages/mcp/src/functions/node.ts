import {
  access,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from "node:fs/promises";
import { extname, isAbsolute, join, relative, resolve } from "node:path";

export { basename, join, resolve } from "node:path";

const IGNORED_FOLDERS = new Set(["node_modules", "dist", "build"]);

const isSvg = (path: string): boolean => extname(path).toLowerCase() === ".svg";

const isIgnored = (folder: string): boolean =>
  folder.startsWith(".") || IGNORED_FOLDERS.has(folder);

const findSvgs = async (folder: string): Promise<string[]> => {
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

export const collectSvgFiles = async (inputs: string[]): Promise<string[]> => {
  const files = new Set<string>();
  for (const input of inputs) {
    const path = resolve(input);
    const info = await stat(path).catch(() => {
      throw new Error(`Not found: ${input}`);
    });
    if (info.isDirectory()) {
      for (const file of await findSvgs(path)) files.add(file);
    } else if (isSvg(path)) {
      files.add(path);
    } else {
      throw new Error(`Not an .svg file: ${input}`);
    }
  }
  return [...files];
};

export const readSvg = (path: string): Promise<string> =>
  readFile(path, "utf8");

export const writeComponent = (path: string, code: string): Promise<void> =>
  writeFile(path, `${code.trimEnd()}\n`);

export const ensureDir = async (path: string): Promise<void> => {
  await mkdir(path, { recursive: true });
};

export const exists = (path: string): Promise<boolean> =>
  access(path).then(
    () => true,
    () => false,
  );

export const display = (path: string): string => {
  const shown = relative(process.cwd(), path);
  if (!shown) return ".";
  return shown.startsWith("..") || isAbsolute(shown) ? path : shown;
};
