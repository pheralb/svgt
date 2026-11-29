import { Command, Option } from "commander";
import { FRAMEWORK_IDS } from "@svgt/core/frameworks";

import { collect } from "./utils/collect";
import { convert } from "./commands/convert";
import { description, version } from "../package.json";

const EXAMPLES = `
Examples:
  svgt arrow-left.svg -f react
  svgt icons/ -f svelte -o src/lib/icons
  svgt icon.svg -f react --svg-prop aria-hidden=true --svg-prop class
  cat icon.svg | svgt -f vue -n ArrowLeft
`;

export const createProgram = (): Command =>
  new Command("svgt")
    .description(description)
    .version(version, "-v, --version", "Show the version.")
    .helpOption("-h, --help", "Show this help.")
    .argument(
      "[inputs...]",
      "SVG files or folders. Without them, reads stdin or lets you pick files.",
    )
    .addOption(
      new Option("-f, --framework <name>", "Framework to output.")
        .choices(FRAMEWORK_IDS)
        .makeOptionMandatory(),
    )
    .option("-o, --out <folder>", "Folder to write the components to.", ".")
    .option(
      "-n, --name <name>",
      "Component name, for a single input. Defaults to the file name in PascalCase.",
    )
    .option("--js", "Output JavaScript instead of TypeScript.")
    .option("--no-dimensions", "Remove width and height from the root <svg>.")
    .option(
      "--svg-prop <name=value>",
      `Set an attribute on the root <svg>. Repeatable. Without "=value", removes it.`,
      collect,
      [],
    )
    .addOption(
      new Option(
        "--expand-props <position>",
        "Where to spread the props on the root <svg>.",
      )
        .choices(["start", "end", "none"])
        .default("end"),
    )
    .addOption(
      new Option(
        "--export-type <type>",
        "How to export the component. React and Web Components only.",
      )
        .choices(["default", "directly"])
        .default("default"),
    )
    .option("--force", "Overwrite existing files without asking.")
    .addHelpText("after", EXAMPLES)
    .showHelpAfterError("(run svgt --help for usage)")
    .action(convert);
