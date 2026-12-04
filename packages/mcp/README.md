# @svgt/mcp

A Model Context Protocol (MCP) server that turns SVG into frontend components, so an AI agent can convert icons inside your project instead of you pasting each one into the svgt playground.

## Installation

Clients start the server with `npx` and talk to it over standard input and output (STDIO), so it needs Node.js 22.13 or later.

### Claude Code

```bash
claude mcp add svgt -- npx -y @svgt/mcp
```

On native Windows (not WSL), Claude Code can't start `npx` directly, so wrap it with `cmd /c`:

```bash
claude mcp add svgt -- cmd /c npx -y @svgt/mcp
```

### OpenAI Codex

```bash
codex mcp add svgt -- npx -y @svgt/mcp
```

Or add it to `~/.codex/config.toml`, which the Codex CLI, IDE extension and app share:

```toml
[mcp_servers.svgt]
command = "npx"
args = ["-y", "@svgt/mcp"]
```

### Cursor

Add it to `.cursor/mcp.json` in your project, or to `~/.cursor/mcp.json` for every project:

```json
{
  "mcpServers": {
    "svgt": {
      "command": "npx",
      "args": ["-y", "@svgt/mcp"]
    }
  }
}
```

### VS Code

Add it to `.vscode/mcp.json` in your workspace. VS Code uses `servers` instead of `mcpServers`:

```json
{
  "servers": {
    "svgt": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@svgt/mcp"]
    }
  }
}
```

### Other clients

Any client that supports STDIO servers can run it with the command `npx` and the arguments `-y @svgt/mcp`.

## Remote server

A hosted server runs at `https://svgt.pheralb.dev/mcp` over Streamable HTTP.

```bash
claude mcp add --transport http svgt https://svgt.pheralb.dev/mcp
```

In clients configured with JSON, such as Cursor, use `url` instead of `command` and `args` (VS Code also needs `"type": "http"`):

```json
{
  "mcpServers": {
    "svgt": {
      "url": "https://svgt.pheralb.dev/mcp"
    }
  }
}
```

## Tools

### `transform-svg`

Transforms SVG into a component and returns the code with the file name the framework expects, such as `ArrowLeft.tsx` for React or `arrow-left.component.ts` for Angular.

| Option        | Type                                                                                            | Default     |
| ------------- | ----------------------------------------------------------------------------------------------- | ----------- |
| `svg`         | `string`                                                                                        | required    |
| `framework`   | `react` \| `preact` \| `solid` \| `svelte` \| `vue` \| `angular` \| `astro` \| `web-components` | required    |
| `name`        | `string`, converted to PascalCase                                                               | `"SvgIcon"` |
| `typescript`  | `boolean`, ignored by Vue and Angular                                                           | `true`      |
| `exportType`  | `default` \| `directly`, only React, Preact, Solid and Web Components                           | `"default"` |
| `dimensions`  | `boolean`, keep `width` and `height` on the root `<svg>`                                        | `true`      |
| `expandProps` | `start` \| `end` \| `none`, only React, Preact, Solid, Svelte and Astro                         | `"end"`     |
| `svgProps`    | `Record<string, string \| null>`, `null` removes the attribute                                  | —           |

### `transform-svg-files`

Reads `.svg` files or folders from disk and writes one component per file to `outDir`, or returns the code when `outDir` is omitted.

> Only available with the local server (`npx -y @svgt/mcp`). The [remote server](#remote-server) can't read your files, so use `transform-svg` with the SVG markup instead.

It accepts the same options as `transform-svg` except `svg`, plus:

| Option   | Type                                                                                                                        | Default                     |
| -------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `paths`  | `string[]`, files or folders; folders are searched recursively, skipping `node_modules`, `dist`, `build` and hidden folders | required                    |
| `outDir` | `string`, created if missing; omit it to get the code back (up to 20 files) without writing anything                        | —                           |
| `name`   | `string`, only with a single input file                                                                                     | the file name in PascalCase |
| `force`  | `boolean`, overwrite components that already exist in `outDir`                                                              | `false`                     |

A component that already exists is skipped and listed in the result unless `force` is set. An SVG that fails to parse, or two SVGs that would write the same file, are reported without stopping the rest, and the call only fails when no file converts.

Relative paths resolve against the server's working directory, which is the folder the client started it from (in most clients, the open project), so absolute paths are the safer choice.

### `list-frameworks`

Lists the supported frameworks, whether each accepts the `typescript` option, and the file names it uses. It takes no options.

## Development

Built with [xmcp](https://xmcp.dev) on top of [`@svgt/core`](https://github.com/pheralb/svgt/tree/main/packages/core).

```bash
pnpm --filter @svgt/mcp dev     # watch mode
pnpm --filter @svgt/mcp build   # dist/stdio.js and dist/http.js
pnpm --filter @svgt/mcp start-http   # http://127.0.0.1:3001/mcp
```

To try a local build in Claude Code:

```bash
claude mcp add svgt-dev -- node /absolute/path/to/packages/mcp/dist/stdio.js
```
