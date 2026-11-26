#!/usr/bin/env node

import { logger } from "./logger";
import { createProgram } from "./program";
import { isCancel } from "./prompts/cancel";

const program = createProgram();

if (process.argv.length <= 2 && process.stdin.isTTY) program.help();

program.parseAsync().catch((error: unknown) => {
  if (isCancel(error)) {
    logger.info("Cancelled.");
    process.exit(130);
  }
  logger.fail(error);
});
