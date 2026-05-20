import type { FastifyInstance } from "fastify";
import {
  feedbackRequestSchema,
  searchRequestSchema,
  sortModeSchema
} from "@aishop/shared";
import type { SearchOrchestrator } from "../modules/agent/search-orchestrator";
import type { InMemorySearchStorage } from "../modules/storage/memory-storage";

export async function registerSearchRoutes(
  app: FastifyInstance,
  deps: {
    orchestrator: SearchOrchestrator;
    storage: InMemorySearchStorage;
  }
) {
  app.post("/api/search", async (request, reply) => {
    const parsed = searchRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Invalid search request",
        issues: parsed.error.issues
      });
    }

    const result = await deps.orchestrator.runSearch(parsed.data);
    return reply.send({
      sessionId: result.sessionId,
      status: result.status,
      warnings: result.warnings
    });
  });

  app.get("/api/search/:sessionId", async (request, reply) => {
    const { sessionId } = request.params as { sessionId: string };
    const { sortMode } = request.query as { sortMode?: string };
    const session = deps.storage.getSession(sessionId);
    if (!session) {
      return reply.status(404).send({ error: "Search session not found" });
    }

    if (sortMode) {
      const parsedSort = sortModeSchema.safeParse(sortMode);
      if (!parsedSort.success) {
        return reply.status(400).send({ error: "Invalid sortMode" });
      }
      return reply.send(deps.orchestrator.rerankSession(session, parsedSort.data));
    }

    return reply.send(session);
  });

  app.post("/api/feedback", async (request, reply) => {
    const parsed = feedbackRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Invalid feedback request",
        issues: parsed.error.issues
      });
    }

    deps.storage.recordFeedback(parsed.data.sessionId, parsed.data.offerId, parsed.data.type);
    return reply.send({ ok: true });
  });
}
