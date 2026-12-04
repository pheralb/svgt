import type { XmcpConfig } from "xmcp";

const config: XmcpConfig = {
  http: {
    host: process.env.MCP_HOST ?? "127.0.0.1",
    port: Number(process.env.MCP_PORT ?? 3001),
  },
  stdio: true,
  paths: {
    tools: "./src/tools",
    prompts: false,
    resources: false,
  },
  template: {
    name: "svgt",
    description: "Transform SVG into frontend components.",
  },
};

export default config;
