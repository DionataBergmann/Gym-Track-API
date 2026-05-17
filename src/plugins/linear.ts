import fp from "fastify-plugin";
import { FastifyInstance } from "fastify";
import { LinearClient } from "@linear/sdk";

export interface LinearPluginOptions {
  apiKey?: string;
}

async function linearPlugin(
  fastify: FastifyInstance,
  options: LinearPluginOptions
) {
  const apiKey = options.apiKey ?? process.env.LINEAR_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Linear API key is required. Set LINEAR_API_KEY environment variable or pass apiKey option."
    );
  }

  const client = new LinearClient({ apiKey });

  // Verify the connection on startup
  fastify.addHook("onReady", async () => {
    try {
      await client.viewer;
      fastify.log.info("Linear plugin connected successfully");
    } catch (err) {
      fastify.log.error({ err }, "Failed to connect to Linear API");
      throw err;
    }
  });

  fastify.decorate("linear", client);
}

export default fp(linearPlugin, {
  name: "linear",
  fastify: "4.x || 5.x",
});
