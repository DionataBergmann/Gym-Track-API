import { LinearClient } from "@linear/sdk";

declare module "fastify" {
  interface FastifyInstance {
    linear: LinearClient;
  }
}
