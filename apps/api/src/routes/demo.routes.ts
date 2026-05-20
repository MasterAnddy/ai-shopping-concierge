import type { FastifyInstance } from "fastify";
import type { SearchOrchestrator } from "../modules/agent/search-orchestrator";
import { getSafetyBoundaryCopy } from "../modules/safety/safety-policy";

export async function registerDemoRoutes(
  app: FastifyInstance,
  deps: {
    orchestrator: SearchOrchestrator;
  }
) {
  app.get("/api/demo/story", async () => {
    const story = await deps.orchestrator.getDemoStory();
    return {
      ...story,
      safety: getSafetyBoundaryCopy()
    };
  });
}
