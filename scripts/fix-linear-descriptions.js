const { LinearClient } = require("@linear/sdk");

const apiKey = process.env.LINEAR_API_KEY;
if (!apiKey) {
  console.error("LINEAR_API_KEY environment variable is required");
  process.exit(1);
}

const client = new LinearClient({ apiKey });

const fixes = [
  {
    identifier: "PER-6",
    description: `## Branch
\`feature/setup-project-base\`

## Descrição
Inicializar o repositório com Fastify 5, TypeScript, Prisma (ORM) e PostgreSQL.

## Critérios de aceite
- [ ] Servidor Fastify rodando na porta configurável via ENV
- [ ] Prisma conectado ao banco
- [ ] Migrations funcionando
- [ ] Health check em GET /health
- [ ] \`.env.example\` documentado`,
  },
  {
    identifier: "PER-9",
    description: `## Branch
\`feature/exercises-crud\`

## Descrição
Modelo e endpoints para gerenciamento do catálogo de exercícios.

## Modelo
\`\`\`
Exercise {
  id, name, muscleGroup, equipment, description
}
\`\`\`

## Endpoints
- \`GET    /exercises\`          — listar (com filtro por muscleGroup)
- \`GET    /exercises/:id\`     — detalhe
- \`POST   /exercises\`         — criar
- \`PUT    /exercises/:id\`     — atualizar
- \`DELETE /exercises/:id\`    — remover

## Critérios de aceite
- [ ] Validação de campos obrigatórios
- [ ] Paginação na listagem`,
  },
  {
    identifier: "PER-10",
    description: `## Branch
\`feature/workout-plans-crud\`

## Descrição
Modelo e endpoints para criação e gestão de planos de treino do usuário.

## Modelo
\`\`\`
WorkoutPlan {
  id, userId, name, description, createdAt
}
\`\`\`

## Endpoints
- \`GET    /workout-plans\`         — planos do usuário autenticado
- \`GET    /workout-plans/:id\`    — detalhe
- \`POST   /workout-plans\`        — criar
- \`PUT    /workout-plans/:id\`    — atualizar
- \`DELETE /workout-plans/:id\`   — remover`,
  },
  {
    identifier: "PER-11",
    description: `## Branch
\`feature/workout-plan-exercises\`

## Descrição
Vincular exercícios a um plano com ordem, séries, repetições e carga alvo.

## Modelo
\`\`\`
WorkoutPlanExercise {
  id, workoutPlanId, exerciseId,
  order, sets, reps, targetWeight, restSeconds
}
\`\`\`

## Endpoints
- \`POST   /workout-plans/:id/exercises\`         — adicionar exercício
- \`PUT    /workout-plans/:id/exercises/:exId\`  — editar séries/carga
- \`DELETE /workout-plans/:id/exercises/:exId\`  — remover
- \`PATCH  /workout-plans/:id/exercises/reorder\` — reordenar lista`,
  },
  {
    identifier: "PER-12",
    description: `## Branch
\`feature/workout-session-lifecycle\`

## Descrição
Endpoints para iniciar uma sessão a partir de um plano e finalizá-la.

## Modelo
\`\`\`
WorkoutSession {
  id, userId, workoutPlanId,
  startedAt, finishedAt, status (active|finished|cancelled)
}
\`\`\`

## Endpoints
- \`POST  /sessions\`               — iniciar sessão (recebe workoutPlanId)
- \`PATCH /sessions/:id/finish\`   — finalizar
- \`PATCH /sessions/:id/cancel\`   — cancelar
- \`GET   /sessions/active\`       — sessão ativa do usuário`,
  },
  {
    identifier: "PER-13",
    description: `## Branch
\`feature/session-exercise-navigation\`

## Descrição
Controle do exercício atual na sessão, permitindo avançar e voltar sem perder estado.

## Modelo
\`\`\`
SessionExerciseState {
  id, sessionId, workoutPlanExerciseId,
  currentSet, status (pending|in_progress|done)
}
\`\`\`

## Endpoints
- \`GET   /sessions/:id/current-exercise\`  — exercício atual
- \`POST  /sessions/:id/next\`             — avançar para o próximo
- \`POST  /sessions/:id/previous\`         — voltar ao anterior

## Critérios de aceite
- [ ] Estado de cada exercício persiste independente da navegação
- [ ] Não permite navegar além do primeiro/último exercício`,
  },
  {
    identifier: "PER-14",
    description: `## Branch
\`feature/session-rest-timer\`

## Descrição
Armazenar e expor o estado do timer de descanso por exercício da sessão, permitindo que o cliente sincronize o timer mesmo ao navegar entre exercícios.

## Modelo (extensão de SessionExerciseState)
\`\`\`
timerStartedAt   DateTime?
timerDurationSec Int        (vem do restSeconds do plano)
\`\`\`

## Endpoints
- \`POST  /sessions/:id/exercises/:exId/timer/start\` — iniciar timer
- \`POST  /sessions/:id/exercises/:exId/timer/reset\` — resetar timer
- \`GET   /sessions/:id/exercises/:exId/timer\`       — estado atual (startedAt + duração)

## Critérios de aceite
- [ ] Ao retornar a um exercício, o cliente recebe startedAt + duração e recalcula o tempo restante
- [ ] Timer sobrevive a navegação entre exercícios`,
  },
  {
    identifier: "PER-15",
    description: `## Branch
\`feature/session-set-tracking\`

## Descrição
Registrar cada série executada (peso real, repetições reais) durante a sessão.

## Modelo
\`\`\`
SessionSet {
  id, sessionId, workoutPlanExerciseId,
  setNumber, actualReps, actualWeight, completedAt
}
\`\`\`

## Endpoints
- \`POST  /sessions/:id/exercises/:exId/sets\`          — registrar série
- \`GET   /sessions/:id/exercises/:exId/sets\`          — listar séries registradas
- \`PATCH /sessions/:id/exercises/:exId/sets/:setId\`   — corrigir série`,
  },
];

async function main() {
  console.log(`Atualizando ${fixes.length} descrições...\n`);
  for (const fix of fixes) {
    const issue = await client.issue(fix.identifier);
    await client.updateIssue(issue.id, { description: fix.description });
    console.log("[OK]", fix.identifier, "—", issue.title);
  }
  console.log("\nPronto!");
}

main().catch((e) => console.error("ERRO:", e.message));
