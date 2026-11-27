import { getStore } from "@netlify/blobs";
import { canDelete, publicMessage, readChatMutation, type ChatMessage } from "../../server/chatMessage.ts";

const HISTORY_LIMIT = 50;
const KEY = "history";

function reply(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}

export default async function chat(request: Request) {
  const deleting = request.method === "DELETE";
  if (request.method !== "GET" && request.method !== "POST" && !deleting) return reply(405);

  let mutation: ReturnType<typeof readChatMutation> = null;
  if (request.method !== "GET") {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
        request.headers.get("sec-fetch-site") === "cross-site") return reply(415);

    try {
      const body = await request.text();
      if (new TextEncoder().encode(body).length > 2048) return reply(413);
      mutation = readChatMutation(JSON.parse(body), deleting);
      if (!mutation) return reply(400);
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
      return Response.json(((entry?.data ?? []) as ChatMessage[]).map(publicMessage), { headers });
    }

    if (!mutation) return reply(400);
    for (let attempt = 0; attempt < 5; attempt++) {
      const entry = await store.getWithMetadata(KEY, { type: "json" });
      const history = (entry?.data ?? []) as ChatMessage[];
      let updated: ChatMessage[];
      if (deleting) {
        const message = history.find(item => item.id === mutation.id);
        if (!message) return reply(404);
        if (!canDelete(message, mutation.ownerHash)) return reply(403);
        updated = history.filter(item => item.id !== mutation.id);
      } else {
        updated = [...history.slice(-(HISTORY_LIMIT - 1)), mutation];
      }

      const saved = await store.setJSON(KEY, updated,
        entry ? { onlyIfMatch: entry.etag } : { onlyIfNew: true });
      if (saved.modified) {
        return deleting ? reply(204) : Response.json({ id: mutation.id }, {
          status: 201, headers: { "Cache-Control": "no-store" },
        });
      }
    }

    return reply(503);
  } catch (error) {
    console.error("Chat storage failed", error);
    return reply(503);
  }
}
