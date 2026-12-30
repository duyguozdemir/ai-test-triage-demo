// Preloaded into the app server during coverage runs: V8 writes NODE_V8_COVERAGE only on a clean exit.
process.on('SIGTERM', () => process.exit(0));
