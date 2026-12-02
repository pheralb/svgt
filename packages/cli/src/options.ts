import type { CliOptions } from "./types";

import { FRAMEWORKS } from "@svgt/core/frameworks";
import { describeOptions } from "./utils/describe";
import {
  transform,
  type ExpandProps,
  type Framework,
  type SvgProps,
  type TransformOptions,
} from "@svgt/core";

const EXPAND_PROPS: Record<CliOptions["expandProps"], ExpandProps> = {
  start: "start",
  end: "end",
  none: false,
};

const parseSvgProps = (entries: string[]): SvgProps | undefined => {
  if (entries.length === 0) return undefined;
  const props: SvgProps = {};
  for (const entry of entries) {
    const index = entry.indexOf("=");
    const name = (index === -1 ? entry : entry.slice(0, index)).trim();
    props[name] = index === -1 ? null : entry.slice(index + 1);
  }
  return props;
};

export interface Settings {
  framework: Framework;
  typescript: boolean;
  render: (svg: string, name: string) => string;
  details: string[];
}

export const resolveSettings = (options: CliOptions): Settings => {
  const { framework } = options;
  const { label, typescriptOption, exportTypeOption, expandPropsOption } =
    FRAMEWORKS[framework];

  if (options.js && !typescriptOption)
    throw new Error(`--js has no effect with ${label}.`);
  if (options.exportType !== "default" && !exportTypeOption)
    throw new Error(`--export-type has no effect with ${label}.`);
  if (options.expandProps !== "end" && !expandPropsOption)
    throw new Error(`--expand-props has no effect with ${label}.`);

  const typescript = !options.js;
  const svgProps = parseSvgProps(options.svgProp);
  const output = {
    dimensions: options.dimensions,
    svgProps,
    expandProps: EXPAND_PROPS[options.expandProps],
    exportType: options.exportType,
  };

  const render = (svg: string, name: string): string => {
    const transformOptions: TransformOptions = { output: { ...output, name } };
    if (typescriptOption) transformOptions.typescript = typescript;
    return transform(svg, framework, transformOptions);
  };

  render("<svg></svg>", "SvgIcon");

  return {
    framework,
    typescript,
    render,
    details: describeOptions(options, svgProps),
  };
};
