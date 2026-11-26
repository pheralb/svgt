import { basename } from "node:path";
import { readFile, stat } from "node:fs/promises";

import { findSvgs } from "./find-svgs";
import { selectFiles } from "../prompts/select-files";

export interface Source {
  label: string;
  name: string;
  read: () => Promise<string>;
}

const DEFAULT_NAME = "SvgIcon";

const collectSvgFiles = async (inputs: string[]): Promise<string[]> => {
  const files: string[] = [];
  for (const input of inputs) {
    const info = await stat(input).catch(() => {
      throw new Error(`Not found: ${input}`);
    });
    if (info.isDirectory()) files.push(...(await findSvgs(input)));
    else files.push(input);
  }
  return files;
};

const readStdin = async (): Promise<string> => {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
};

const fromStdin = async (name?: string): Promise<Source[]> => {
  const svg = await readStdin();
  return [
    {
      label: "stdin",
      name: name ?? DEFAULT_NAME,
      read: () => Promise.resolve(svg),
    },
  ];
};

const fromFiles = (files: string[], name?: string): Source[] => {
  if (name && files.length > 1)
    throw new Error("--name can only be used with a single input.");
  return files.map((file) => ({
    label: file,
    name: name ?? basename(file),
    read: () => readFile(file, "utf8"),
  }));
};

export const getSources = async (
  inputs: string[],
  name?: string,
): Promise<Source[]> => {
  if (inputs.length > 0) {
    const files = await collectSvgFiles(inputs);
    if (files.length === 0) throw new Error("No .svg files found.");
    return fromFiles(files, name);
  }
  if (!process.stdin.isTTY) return fromStdin(name);
  return fromFiles(await selectFiles(), name);
};
