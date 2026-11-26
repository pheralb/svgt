import type { ExpandProps, ExportType, Framework } from "svgt";

export interface CliOptions {
  framework: Framework;
  out: string;
  name?: string;
  js?: boolean;
  dimensions: boolean;
  svgProp: string[];
  expandProps: Exclude<ExpandProps, false> | "none";
  exportType: ExportType;
  force?: boolean;
}
