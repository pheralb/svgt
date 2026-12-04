# @svgt/mcp

## 0.1.0

### Minor Changes

- 3c2af72: Initial release.

  - `transform-svg`: transforms SVG markup and returns the component code and its file name.
  - `transform-svg-files`: reads `.svg` files or folders and writes one component per file, or returns the code. Only over STDIO.
  - `list-frameworks`: lists the supported frameworks and the options each one uses.

  ```bash
  claude mcp add svgt -- npx -y @svgt/mcp
  ```
