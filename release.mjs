import { spawnSync } from "node:child_process";

const steps = [
  { label: "🌱 Building @svgt/core", command: "pnpm build:core" },
  { label: "🛠️ Building @svgt/cli", command: "pnpm build:cli" },
  { label: "🤖 Building @svgt/mcp", command: "pnpm build:mcp" },
  { label: "🧑‍🚀 Publishing Packages", command: "pnpm changeset publish" },
];

for (const { label, command } of steps) {
  console.log(`\n${label}\n> ${command}\n`);

  const { status, signal, error } = spawnSync(command, {
    stdio: "inherit",
    shell: true,
  });

  if (status !== 0) {
    const reason = error
      ? error.message
      : signal
        ? `killed by ${signal}`
        : `exited with code ${status}`;
    console.error(`\n❌ Failed: ${label} (${reason})`);
    process.exit(status ?? 1);
  }
}

console.log("\n🚀 Release done.");
