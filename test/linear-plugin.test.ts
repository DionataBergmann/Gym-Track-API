import assert from "node:assert/strict";
import test from "node:test";
import Fastify from "fastify";
import linearPlugin from "../src/plugins/linear";

test("linear plugin fails fast when no API key is configured", async (t) => {
  const originalApiKey = process.env.LINEAR_API_KEY;
  delete process.env.LINEAR_API_KEY;
  t.after(() => {
    if (originalApiKey === undefined) {
      delete process.env.LINEAR_API_KEY;
    } else {
      process.env.LINEAR_API_KEY = originalApiKey;
    }
  });

  const app = Fastify({ logger: false });
  t.after(() => app.close());

  await assert.rejects(
    async () => {
      await app.register(linearPlugin);
      await app.ready();
    },
    /Linear API key is required/
  );
});
