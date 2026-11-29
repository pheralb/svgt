import type { SvgProps } from "@svgt/core";
import type { CliOptions } from "../types";

const describeSvgProps = (props: SvgProps = {}): string[] =>
  Object.entries(props).map(([name, value]) =>
    value === null ? `${name} removed` : `${name}="${value}"`,
  );

export const describeOptions = (
  options: CliOptions,
  svgProps?: SvgProps,
): string[] => [
  ...describeSvgProps(svgProps),
  ...(options.js ? ["JavaScript"] : []),
  ...(options.dimensions ? [] : ["no dimensions"]),
  ...(options.expandProps === "start" ? ["props at start"] : []),
  ...(options.expandProps === "none" ? ["no props"] : []),
  ...(options.exportType === "directly" ? ["export directly"] : []),
];
