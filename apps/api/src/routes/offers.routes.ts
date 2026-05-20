import type { FastifyInstance } from "fastify";
import { calculateRewardBreakdown } from "../modules/rewards/reward-normalizer";
import type { InMemorySearchStorage } from "../modules/storage/memory-storage";

export async function registerOfferRoutes(
  app: FastifyInstance,
  deps: {
    storage: InMemorySearchStorage;
  }
) {
  app.get("/api/offers/:offerId", async (request, reply) => {
    const { offerId } = request.params as { offerId: string };
    const offer = deps.storage.getOffer(offerId);
    if (!offer) return reply.status(404).send({ error: "Offer not found" });

    return reply.send({
      offer,
      rewardBreakdown: calculateRewardBreakdown(offer),
      sourceProvider: offer.platform,
      fetchedAt: offer.fetchedAt
    });
  });

  app.get("/api/product-groups/:productGroupId", async (request, reply) => {
    const { productGroupId } = request.params as { productGroupId: string };
    const group = deps.storage.getProductGroup(productGroupId);
    if (!group) return reply.status(404).send({ error: "Product group not found" });
    return reply.send(group);
  });
}
