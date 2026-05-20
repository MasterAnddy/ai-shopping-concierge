import cors from "@fastify/cors";
import Fastify from "fastify";
import { env } from "./config/env";
import { SearchOrchestrator } from "./modules/agent/search-orchestrator";
import { InMemorySearchStorage } from "./modules/storage/memory-storage";
import { registerDemoRoutes } from "./routes/demo.routes";
import { registerOfferRoutes } from "./routes/offers.routes";
import { registerSearchRoutes } from "./routes/search.routes";

export async function buildServer() {
  const app = Fastify({
    logger: {
      level: "info"
    }
  });

  await app.register(cors, {
    origin: [env.WEB_ORIGIN, "http://localhost:3000"],
    methods: ["GET", "POST", "OPTIONS"]
  });

  const storage = new InMemorySearchStorage();
  const orchestrator = new SearchOrchestrator(env, storage);

  app.get("/health", async () => ({
    ok: true,
    service: "ai-shopping-concierge-api"
  }));

  await registerSearchRoutes(app, { orchestrator, storage });
  await registerOfferRoutes(app, { storage });
  await registerDemoRoutes(app, { orchestrator });

  return app;
}

if (!process.env.VITEST) {
  const app = await buildServer();
  await app.listen({
    port: env.API_PORT,
    host: "0.0.0.0"
  });
}
