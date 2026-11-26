import type { Customizer } from "./types";

export type SvgProps = Record<string, string | null>;

const ATTRIBUTE_NAME = /^[A-Za-z_][\w:.-]*$/;

export const isAttributeName = (name: string): boolean =>
  ATTRIBUTE_NAME.test(name);

/**
 * Adds, replaces or removes attributes of the root `<svg>`.
 * Each framework then prints them with its own syntax, like any other attribute.
 */
export const svgProps: Customizer<SvgProps> = (root, props) => {
  for (const [name, value] of Object.entries(props)) {
    if (!isAttributeName(name)) {
      throw new Error(`[svgt] Invalid attribute name in svgProps: "${name}"`);
    }
    const index = root.attributes.findIndex(
      (attribute) => attribute.name === name,
    );
    if (value === null) {
      root.attributes = root.attributes.filter(
        (attribute) => attribute.name !== name,
      );
    } else if (index === -1) {
      root.attributes.push({ name, value });
    } else {
      root.attributes[index] = { name, value };
    }
  }
};
