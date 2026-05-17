# Gym-Track-API

A Fastify-based REST API for gym tracking with a [Linear](https://linear.app) plugin for project management integration.

## Stack

- **Runtime**: Node.js 22 + TypeScript
- **Framework**: [Fastify 5](https://fastify.dev)
- **Linear SDK**: [@linear/sdk](https://www.npmjs.com/package/@linear/sdk)

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and set LINEAR_API_KEY

# 3. Start in development mode
npm run dev
```

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP port | `3000` |
| `HOST` | Bind address | `0.0.0.0` |
| `NODE_ENV` | Environment | `development` |
| `LOG_LEVEL` | Pino log level | `info` |
| `CORS_ORIGIN` | Allowed CORS origin | `*` |
| `LINEAR_API_KEY` | Linear personal API key — [generate one here](https://linear.app/settings/api) | *(required)* |

## API endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/api/linear/viewer` | Authenticated Linear user |
| `GET` | `/api/linear/issues` | List issues (`?limit=25`) |
| `GET` | `/api/linear/issues/:id` | Get a single issue by ID |

## Plugin architecture

Plugins live in `src/plugins/`. Each plugin is wrapped with [`fastify-plugin`](https://github.com/fastify/fastify-plugin) so decorations are scoped to the whole server instance.

Register the Linear plugin:

```typescript
import linearPlugin from "./plugins/linear.js";

await fastify.register(linearPlugin, {
  apiKey: process.env.LINEAR_API_KEY, // or omit to read from env automatically
});

// fastify.linear is now a LinearClient
const viewer = await fastify.linear.viewer;
```

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start with hot-reload (tsx watch) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled output |
| `npm run typecheck` | Type-check without emitting |
