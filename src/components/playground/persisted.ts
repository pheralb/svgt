import type { ExpandProps, ExportType } from "@svgt/core";
import { FRAMEWORK_IDS, type Framework } from "@svgt/core/frameworks";

import {
  boolean,
  isRecord,
  oneOf,
  persisted,
  string,
  type CookieReader,
} from "@/utils/storage";

const EXPAND_PROPS: readonly ExpandProps[] = ["start", "end", false];
const EXPORT_TYPES: readonly ExportType[] = ["default", "directly"];

/** The active framework tab and the options sheet. */
export interface PlaygroundSettings {
  framework?: Framework;
  typescript?: boolean;
  dimensions?: boolean;
  optimize?: boolean;
  showOptimized?: boolean;
  expandProps?: ExpandProps;
  exportType?: ExportType;
  svgProps?: [string, string][];
}

export interface PlaygroundSvg {
  svg: string;
  name: string;
}

export interface PlaygroundState {
  settings: PlaygroundSettings;
  svg: PlaygroundSvg | null;
}

const parseSettings = (value: unknown): PlaygroundSettings | null => {
  if (!isRecord(value)) return null;
  const svgProps = Array.isArray(value.svgProps)
    ? value.svgProps.filter(
        (row): row is [string, string] =>
          Array.isArray(row) &&
          row.length === 2 &&
          typeof row[0] === "string" &&
          typeof row[1] === "string",
      )
    : undefined;
  return {
    framework: oneOf(FRAMEWORK_IDS, value.framework),
    typescript: boolean(value.typescript),
    dimensions: boolean(value.dimensions),
    optimize: boolean(value.optimize),
    showOptimized: boolean(value.showOptimized),
    expandProps: oneOf(EXPAND_PROPS, value.expandProps),
    exportType: oneOf(EXPORT_TYPES, value.exportType),
    svgProps,
  };
};

const parseSvg = (value: unknown): PlaygroundSvg | null => {
  if (!isRecord(value)) return null;
  const svg = string(value.svg);
  const name = string(value.name);
  return svg === undefined || name === undefined ? null : { svg, name };
};

export const playgroundSettings = persisted({
  key: "svgt-playground",
  parse: parseSettings,
});

export const playgroundSvg = persisted({
  key: "svgt-svg",
  parse: parseSvg,
});

export const readPlaygroundState = (
  cookies: CookieReader,
): PlaygroundState => ({
  settings: playgroundSettings.read(cookies) ?? {},
  svg: playgroundSvg.read(cookies),
});
