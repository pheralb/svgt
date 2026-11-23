export interface SvgAttribute {
  name: string;
  value: string;
}

export interface SvgElement {
  type: "element";
  name: string;
  attributes: SvgAttribute[];
  children: SvgNode[];
}

export interface SvgText {
  type: "text";
  value: string;
}

export type SvgNode = SvgElement | SvgText;

const NAME_CHAR = /[\w:.-]/;
const WHITESPACE = /\s/;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export const decodeEntities = (value: string): string =>
  value.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, entity: string) => {
    if (entity[0] === "#") {
      const code =
        entity[1] === "x" || entity[1] === "X"
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    return ENTITIES[entity.toLowerCase()] ?? match;
  });

export const parseSvg = (input: string): SvgElement => {
  const source = input.trim();
  let pos = 0;

  const fail = (message: string): never => {
    throw new Error(`[svgt] ${message} (at position ${pos})`);
  };

  const skipWhitespace = () => {
    while (pos < source.length && WHITESPACE.test(source[pos]!)) pos++;
  };

  const skipUntil = (token: string) => {
    const end = source.indexOf(token, pos);
    if (end === -1) fail(`Expected "${token}"`);
    pos = end + token.length;
  };

  const readName = (): string => {
    const start = pos;
    while (pos < source.length && NAME_CHAR.test(source[pos]!)) pos++;
    if (start === pos) fail("Expected a tag or attribute name");
    return source.slice(start, pos);
  };

  const readAttributes = (): SvgAttribute[] => {
    const attributes: SvgAttribute[] = [];
    for (;;) {
      skipWhitespace();
      const char = source[pos];
      if (char === undefined) fail("Unexpected end of input");
      if (char === ">" || char === "/") return attributes;

      const name = readName();
      skipWhitespace();
      let value = "";
      if (source[pos] === "=") {
        pos++;
        skipWhitespace();
        const quote = source[pos];
        if (quote === '"' || quote === "'") {
          const end = source.indexOf(quote, pos + 1);
          if (end === -1) fail(`Unclosed attribute value for "${name}"`);
          value = source.slice(pos + 1, end);
          pos = end + 1;
        } else {
          const start = pos;
          while (pos < source.length && !/[\s/>]/.test(source[pos]!)) pos++;
          value = source.slice(start, pos);
        }
      }
      attributes.push({ name, value: decodeEntities(value) });
    }
  };

  const parseChildren = (parent: SvgElement | null): SvgNode[] => {
    const nodes: SvgNode[] = [];

    while (pos < source.length) {
      if (source.startsWith("<!--", pos)) {
        skipUntil("-->");
      } else if (source.startsWith("<![CDATA[", pos)) {
        const start = pos + 9;
        skipUntil("]]>");
        nodes.push({ type: "text", value: source.slice(start, pos - 3) });
      } else if (source.startsWith("<?", pos)) {
        skipUntil("?>");
      } else if (source.startsWith("<!", pos)) {
        skipUntil(">");
      } else if (source.startsWith("</", pos)) {
        pos += 2;
        const name = readName();
        if (!parent || name !== parent.name) {
          fail(`Unexpected closing tag </${name}>`);
        }
        skipWhitespace();
        skipUntil(">");
        return nodes;
      } else if (source[pos] === "<") {
        pos++;
        const element: SvgElement = {
          type: "element",
          name: readName(),
          attributes: readAttributes(),
          children: [],
        };
        if (source[pos] === "/") {
          pos++;
          if (source[pos] !== ">") fail("Expected '>'");
          pos++;
        } else {
          pos++;
          element.children = parseChildren(element);
        }
        nodes.push(element);
      } else {
        const end = source.indexOf("<", pos);
        const raw = source.slice(pos, end === -1 ? source.length : end);
        pos = end === -1 ? source.length : end;
        const value = decodeEntities(raw).replace(/\s+/g, " ");
        if (value.trim()) nodes.push({ type: "text", value: value.trim() });
      }
    }

    if (parent) fail(`Unclosed tag <${parent.name}>`);
    return nodes;
  };

  const root = parseChildren(null).find(
    (node): node is SvgElement =>
      node.type === "element" && node.name === "svg",
  );
  if (!root) throw new Error("[svgt] No <svg> root element found");
  return root;
};
