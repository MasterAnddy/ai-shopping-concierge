import { searchIntentSchema, type SearchIntent, type SearchRequest } from "@aishop/shared";
import type { Env } from "../../config/env";

export interface AgentProvider {
  parseIntent(request: SearchRequest): Promise<SearchIntent | undefined>;
}

export class OpenAIAgentProvider implements AgentProvider {
  constructor(private readonly env: Env) {}

  async parseIntent(request: SearchRequest): Promise<SearchIntent | undefined> {
    if (!this.env.OPENAI_API_KEY) return undefined;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: this.env.OPENAI_MODEL,
        temperature: 0.1,
        messages: [
          {
            role: "system",
            content:
              "Extract shopping search intent as strict JSON. Do not invent unknown fields. Use language zh, ja, en, or auto. confidence must be high, medium, or low."
          },
          {
            role: "user",
            content: JSON.stringify(request)
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) return undefined;
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return undefined;

    try {
      return searchIntentSchema.parse(JSON.parse(content));
    } catch {
      return undefined;
    }
  }
}
