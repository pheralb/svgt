# syntax=docker/dockerfile:1

FROM node:24-slim AS build
RUN npm install -g pnpm@12.11.2
WORKDIR /app
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir /pnpm/store --filter "@svgt/mcp..."
# xmcp bakes host and port into dist/http.js
RUN MCP_HOST=0.0.0.0 MCP_PORT=3001 pnpm --filter "@svgt/mcp..." run build

# dist/http.js
FROM node:24-alpine AS runtime
LABEL org.opencontainers.image.source="https://github.com/pheralb/svgt" \
    org.opencontainers.image.description="svgt MCP server over HTTP"
ENV NODE_ENV=production
WORKDIR /app
COPY --link --from=build --chown=1000:1000 /app/packages/mcp/dist ./dist
USER node
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1:3001/health || exit 1
CMD ["node", "dist/http.js"]
