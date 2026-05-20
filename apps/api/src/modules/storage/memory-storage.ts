import type {
  ProductGroup,
  ProductOffer,
  Recommendation,
  SearchIntent,
  SearchLanguage,
  SearchSessionResult,
  SortMode
} from "@aishop/shared";
import { randomUUID } from "node:crypto";

type CreateSessionInput = {
  rawQuery: string;
  language: SearchLanguage;
  sortMode: SortMode;
};

export class InMemorySearchStorage {
  private readonly sessions = new Map<string, SearchSessionResult>();
  private readonly offers = new Map<string, ProductOffer>();
  private readonly groups = new Map<string, ProductGroup>();
  private readonly feedback: Array<{
    sessionId: string;
    offerId: string;
    type: string;
    createdAt: string;
  }> = [];

  createSession(input: CreateSessionInput): SearchSessionResult {
    const now = new Date().toISOString();
    const session: SearchSessionResult = {
      sessionId: randomUUID(),
      rawQuery: input.rawQuery,
      language: input.language,
      status: "running",
      sortMode: input.sortMode,
      offers: [],
      productGroups: [],
      recommendations: [],
      warnings: [],
      createdAt: now,
      updatedAt: now
    };
    this.sessions.set(session.sessionId, session);
    return session;
  }

  completeSession(
    sessionId: string,
    data: {
      intent: SearchIntent;
      offers: ProductOffer[];
      productGroups: ProductGroup[];
      recommendations: Recommendation[];
      warnings: string[];
    }
  ): SearchSessionResult {
    const existing = this.mustGetSession(sessionId);
    const session: SearchSessionResult = {
      ...existing,
      ...data,
      status: "completed",
      updatedAt: new Date().toISOString()
    };
    this.sessions.set(sessionId, session);
    data.offers.forEach((offer) => this.offers.set(offer.id, offer));
    data.productGroups.forEach((group) => this.groups.set(group.id, group));
    return session;
  }

  failSession(sessionId: string, warnings: string[]): SearchSessionResult {
    const existing = this.mustGetSession(sessionId);
    const session: SearchSessionResult = {
      ...existing,
      status: "failed",
      warnings,
      updatedAt: new Date().toISOString()
    };
    this.sessions.set(sessionId, session);
    return session;
  }

  getSession(sessionId: string): SearchSessionResult | undefined {
    return this.sessions.get(sessionId);
  }

  getSessionWithSort(sessionId: string, sortMode: SortMode): SearchSessionResult | undefined {
    const session = this.sessions.get(sessionId);
    if (!session) return undefined;
    if (session.sortMode === sortMode) return session;
    return { ...session, sortMode };
  }

  getOffer(offerId: string): ProductOffer | undefined {
    return this.offers.get(offerId);
  }

  getProductGroup(groupId: string):
    | {
        group: ProductGroup;
        offers: ProductOffer[];
      }
    | undefined {
    const group = this.groups.get(groupId);
    if (!group) return undefined;
    return {
      group,
      offers: group.offerIds
        .map((offerId) => this.offers.get(offerId))
        .filter((offer): offer is ProductOffer => Boolean(offer))
    };
  }

  recordFeedback(sessionId: string, offerId: string, type: string): void {
    this.feedback.push({
      sessionId,
      offerId,
      type,
      createdAt: new Date().toISOString()
    });
  }

  private mustGetSession(sessionId: string): SearchSessionResult {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error(`Session not found: ${sessionId}`);
    return session;
  }
}
