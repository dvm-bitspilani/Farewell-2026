import { getStore } from "@netlify/blobs";
import { cheats } from "../../src/data/cheats.ts";

const HISTORY_LIMIT = 50;
const KEY = "history";

type Message = { id: string; text: string };

function reply(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}

export default async function chat(request: Request) {
  if (request.method !== "GET" && request.method !== "POST") return reply(405);

  let text = "";
  if (request.method === "POST") {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
        request.headers.get("sec-fetch-site") === "cross-site") return reply(415);

    try {
      const body = await request.text();
      if (new TextEncoder().encode(body).length > 2048) return reply(413);
      const value: unknown = JSON.parse(body);
      text = typeof value === "string" ? value.trim() : "";
      if (!text || text.length > 250 || Object.hasOwn(cheats, text.toUpperCase())) return reply(400);
    } catch {
      return reply(400);
    }
  }

  try {
    const context = process.env.CONTEXT ?? "production";
    const store = getStore({ name: `farewell-chat-${context}`, consistency: "strong" });
    if (request.method === "GET") {
      const entry = await store.getWithMetadata(KEY, { type: "json" });
      if (entry?.etag && request.headers.get("if-none-match") === entry.etag) return reply(304);

      const headers = new Headers({ "Cache-Control": "no-store" });
      if (entry?.etag) headers.set("ETag", entry.etag);
      return Response.json(entry?.data ?? [], { headers });
    }

    const message = { id: crypto.randomUUID(), text };
    for (let attempt = 0; attempt < 5; attempt++) {
      const entry = await store.getWithMetadata(KEY, { type: "json" });
      const history = (entry?.data ?? []) as Message[];
      const saved = await store.setJSON(KEY, [...history.slice(-(HISTORY_LIMIT - 1)), message],
        entry ? { onlyIfMatch: entry.etag } : { onlyIfNew: true });
      if (saved.modified) return reply(201);
    }

    return reply(503);
  } catch (error) {
    console.error("Chat storage failed", error);
    return reply(503);
  }
}
