export const PACKAGE_MANAGERS = ["npm", "pnpm", "bun", "yarn"] as const;

const STORAGE_KEY = "svgt:package-manager";

export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const isPackageManager = (value: unknown): value is PackageManager =>
  PACKAGE_MANAGERS.includes(value as PackageManager);

export const toPackageManagerCommands = (
  code: string,
): Record<PackageManager, string> | null => {
  const line = code.trim();
  if (line.includes("\n")) return null;

  const npx = /^npx\s+(?:(?:-y|--yes)\s+)?(.+)$/.exec(line);
  if (npx) {
    const command = npx[1];
    return {
      npm: line,
      pnpm: `pnpm dlx ${command}`,
      bun: `bunx ${command}`,
      yarn: `yarn dlx ${command}`,
    };
  }

  const [bin, sub, ...args] = line.split(/\s+/);
  if (bin !== "npm" || (sub !== "i" && sub !== "install")) return null;

  const packages = args.filter((arg) => !arg.startsWith("-"));
  const flags = args.filter((arg) => arg.startsWith("-"));
  const global = flags.some((flag) => flag === "-g" || flag === "--global");
  const dev = flags.some((flag) => flag === "-D" || flag === "--save-dev");
  const known = flags.every((flag) =>
    ["-g", "--global", "-D", "--save-dev"].includes(flag),
  );
  if (!packages.length || !known || (global && dev)) return null;

  const list = packages.join(" ");
  return {
    npm: line,
    pnpm: `pnpm add ${global ? "-g " : dev ? "-D " : ""}${list}`,
    bun: `bun add ${global ? "-g " : dev ? "-d " : ""}${list}`,
    yarn: global
      ? `yarn global add ${list}`
      : `yarn add ${dev ? "-D " : ""}${list}`,
  };
};

let current = $state<PackageManager>("npm");

export const packageManager = {
  get current() {
    return current;
  },
  set current(value: PackageManager) {
    current = value;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      console.error("[package-manager] Failed to save package manager choice");
    }
  },
  restore() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (isPackageManager(stored)) current = stored;
    } catch {
      console.log("[package-manager] Failed to restore package manager choice");
    }
  },
};
