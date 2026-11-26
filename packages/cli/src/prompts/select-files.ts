import { relative } from "node:path";

import checkbox from "@inquirer/checkbox";
import { findSvgs } from "../utils/find-svgs";
import { cancelOnEscape, keysHelpTip } from "./cancel";

export const selectFiles = async (): Promise<string[]> => {
  const files = await findSvgs(".");
  if (files.length === 0)
    throw new Error(
      "No .svg files found in this folder. Pass a file or folder to convert.",
    );

  const { signal, dispose } = cancelOnEscape();
  try {
    return await checkbox(
      {
        message: "Which SVG files do you want to convert?",
        choices: files.map((file) => ({
          value: file,
          name: relative(".", file),
        })),
        pageSize: 15,
        required: true,
        theme: { style: { keysHelpTip } },
      },
      { output: process.stderr, signal },
    );
  } finally {
    dispose();
  }
};
