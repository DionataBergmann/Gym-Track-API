import Fastify from "fastify";
import cors from "@fastify/cors";
import linearPlugin from "./plugins/linear.js";
import linearRoutes from "./routes/linear.js";

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? "info",
    transport:
      process.env.NODE_ENV !== "production"
        ? { target: "pino-pretty" }
        : undefined,
  },
});

async function start() {
  await fastify.register(cors, {
    origin: process.env.CORS_ORIGIN ?? "*",
  });

  await fastify.register(linearPlugin, {
    apiKey: process.env.LINEAR_API_KEY,
  });

  await fastify.register(linearRoutes, { prefix: "/api" });

  fastify.get("/health", async () => ({ status: "ok" }));

  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? "0.0.0.0";

  await fastify.listen({ port, host });
}

start().catch((err) => {
  fastify.log.error(err);
  process.exit(1);
});
