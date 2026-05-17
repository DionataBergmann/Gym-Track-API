import { FastifyInstance } from "fastify";

export default async function linearRoutes(fastify: FastifyInstance) {
  fastify.get("/linear/viewer", async (_request, reply) => {
    const viewer = await fastify.linear.viewer;
    return reply.send({
      id: viewer.id,
      name: viewer.name,
      email: viewer.email,
    });
  });

  fastify.get("/linear/issues", async (request, reply) => {
    const query = request.query as { teamId?: string; limit?: string };
    const variables: Record<string, unknown> = {
      first: query.limit ? parseInt(query.limit, 10) : 25,
    };

    const issues = await fastify.linear.issues(variables);
    const nodes = await issues.nodes;

    const result = await Promise.all(
      nodes.map(async (issue) => ({
        id: issue.id,
        identifier: issue.identifier,
        title: issue.title,
        priority: issue.priority,
        state: issue.state ? (await issue.state).name : null,
        url: issue.url,
        createdAt: issue.createdAt,
        updatedAt: issue.updatedAt,
      }))
    );

    return reply.send({ issues: result });
  });

  fastify.get<{ Params: { id: string } }>(
    "/linear/issues/:id",
    async (request, reply) => {
      const issue = await fastify.linear.issue(request.params.id);

      if (!issue) {
        return reply.status(404).send({ error: "Issue not found" });
      }

      const [state, assignee, team] = await Promise.all([
        issue.state,
        issue.assignee,
        issue.team,
      ]);

      return reply.send({
        id: issue.id,
        identifier: issue.identifier,
        title: issue.title,
        description: issue.description,
        priority: issue.priority,
        state: state ? { id: state.id, name: state.name } : null,
        assignee: assignee
          ? { id: assignee.id, name: assignee.name }
          : null,
        team: team ? { id: team.id, name: team.name } : null,
        url: issue.url,
        createdAt: issue.createdAt,
        updatedAt: issue.updatedAt,
      });
    }
  );
}
