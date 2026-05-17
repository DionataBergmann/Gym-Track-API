import assert from "node:assert/strict";
import test from "node:test";
import Fastify from "fastify";
import linearRoutes from "../src/routes/linear";

function buildApp(linear: unknown) {
  const app = Fastify({ logger: false });
  app.decorate("linear", linear);
  app.register(linearRoutes);
  return app;
}

test("GET /linear/viewer returns only the public viewer fields", async (t) => {
  const app = buildApp({
    viewer: Promise.resolve({
      id: "user-1",
      name: "Ada Lovelace",
      email: "ada@example.com",
      admin: true,
    }),
  });
  t.after(() => app.close());

  const response = await app.inject({
    method: "GET",
    url: "/linear/viewer",
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), {
    id: "user-1",
    name: "Ada Lovelace",
    email: "ada@example.com",
  });
});

test("GET /linear/issues defaults the page size and resolves issue state names", async (t) => {
  const createdAt = new Date("2026-01-02T03:04:05.000Z");
  const updatedAt = new Date("2026-01-03T04:05:06.000Z");
  const calls: Array<Record<string, unknown>> = [];
  const app = buildApp({
    issues: async (variables: Record<string, unknown>) => {
      calls.push(variables);

      return {
        nodes: Promise.resolve([
          {
            id: "issue-1",
            identifier: "PER-1",
            title: "Create workout",
            priority: 2,
            state: Promise.resolve({ name: "Todo" }),
            url: "https://linear.app/example/issue/PER-1",
            createdAt,
            updatedAt,
          },
          {
            id: "issue-2",
            identifier: "PER-2",
            title: "Track sets",
            priority: 1,
            state: null,
            url: "https://linear.app/example/issue/PER-2",
            createdAt,
            updatedAt,
          },
        ]),
      };
    },
  });
  t.after(() => app.close());

  const response = await app.inject({
    method: "GET",
    url: "/linear/issues",
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(calls, [{ first: 25 }]);
  assert.deepEqual(response.json(), {
    issues: [
      {
        id: "issue-1",
        identifier: "PER-1",
        title: "Create workout",
        priority: 2,
        state: "Todo",
        url: "https://linear.app/example/issue/PER-1",
        createdAt: createdAt.toISOString(),
        updatedAt: updatedAt.toISOString(),
      },
      {
        id: "issue-2",
        identifier: "PER-2",
        title: "Track sets",
        priority: 1,
        state: null,
        url: "https://linear.app/example/issue/PER-2",
        createdAt: createdAt.toISOString(),
        updatedAt: updatedAt.toISOString(),
      },
    ],
  });
});

test("GET /linear/issues forwards an explicit page size to Linear", async (t) => {
  const calls: Array<Record<string, unknown>> = [];
  const app = buildApp({
    issues: async (variables: Record<string, unknown>) => {
      calls.push(variables);

      return {
        nodes: Promise.resolve([]),
      };
    },
  });
  t.after(() => app.close());

  const response = await app.inject({
    method: "GET",
    url: "/linear/issues?limit=7",
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(calls, [{ first: 7 }]);
  assert.deepEqual(response.json(), { issues: [] });
});

test("GET /linear/issues/:id maps issue details and nullable relations", async (t) => {
  const createdAt = new Date("2026-02-02T03:04:05.000Z");
  const updatedAt = new Date("2026-02-03T04:05:06.000Z");
  const requestedIds: string[] = [];
  const app = buildApp({
    issue: async (id: string) => {
      requestedIds.push(id);

      return {
        id: "issue-1",
        identifier: "PER-1",
        title: "Create workout",
        description: "Build the workout creation flow",
        priority: 2,
        state: Promise.resolve({ id: "state-1", name: "In Progress" }),
        assignee: Promise.resolve(null),
        team: Promise.resolve({ id: "team-1", name: "Gym Track" }),
        url: "https://linear.app/example/issue/PER-1",
        createdAt,
        updatedAt,
      };
    },
  });
  t.after(() => app.close());

  const response = await app.inject({
    method: "GET",
    url: "/linear/issues/PER-1",
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(requestedIds, ["PER-1"]);
  assert.deepEqual(response.json(), {
    id: "issue-1",
    identifier: "PER-1",
    title: "Create workout",
    description: "Build the workout creation flow",
    priority: 2,
    state: { id: "state-1", name: "In Progress" },
    assignee: null,
    team: { id: "team-1", name: "Gym Track" },
    url: "https://linear.app/example/issue/PER-1",
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  });
});

test("GET /linear/issues/:id returns 404 when Linear has no matching issue", async (t) => {
  const app = buildApp({
    issue: async () => null,
  });
  t.after(() => app.close());

  const response = await app.inject({
    method: "GET",
    url: "/linear/issues/PER-404",
  });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.json(), { error: "Issue not found" });
});
