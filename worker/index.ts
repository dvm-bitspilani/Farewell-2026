import { DurableObject } from "cloudflare:workers";
import { canDelete, publicMessage, readChatMutation, type ChatMessage } from "./chatMessage.ts";

interface Env {
  CHAT: DurableObjectNamespace<ChatRoom>;
}

const HISTORY_LIMIT = 50;
const MAX_BODY_BYTES = 2048;

function reply(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}

export class ChatRoom extends DurableObject<Env> {
  messages: ChatMessage[] = [];
  lastSent = new Map<string, number>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    void ctx.blockConcurrencyWhile(async () => {
      this.messages = await ctx.storage.get<ChatMessage[]>("history") ?? [];
    });
  }

  broadcast(type: string, data: unknown) {
    const payload = JSON.stringify({ type, data });
    for (const socket of this.ctx.getWebSockets()) {
      try { socket.send(payload); } catch { /* Socket already closed. */ }
    }
  }

  async fetch(request: Request) {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/chat/ws") {
      if (request.headers.get("Upgrade") !== "websocket") return reply(426);
      const { 0: client, 1: server } = new WebSocketPair();
      this.ctx.acceptWebSocket(server);
      server.send(JSON.stringify({ type: "history", data: this.messages.map(publicMessage) }));
      return new Response(null, { status: 101, webSocket: client });
    }

    const deleting = request.method === "DELETE";
    if (request.method !== "POST" && !deleting) return reply(405);
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
        request.headers.get("sec-fetch-site") === "cross-site") return reply(415);

    let mutation: ChatMessage | null;
    try {
      const body = await request.text();
      if (encoder.encode(body).byteLength > MAX_BODY_BYTES) return reply(413);
      mutation = await readChatMutation(JSON.parse(body), deleting);
    } catch {
      return reply(400);
    }
    if (!mutation) return reply(400);

    if (deleting) {
      const message = this.messages.find(item => item.id === mutation.id);
      if (!message) return reply(404);
      if (!canDelete(message, mutation.ownerHash)) return reply(403);
      this.messages = this.messages.filter(item => item.id !== mutation.id);
      await this.ctx.storage.put("history", this.messages);
      this.broadcast("delete", mutation.id);
      return reply(204);
    }

    const now = Date.now();
    for (const [key, time] of this.lastSent) {
      if (now - time >= 800) this.lastSent.delete(key);
    }
    const address = request.headers.get("CF-Connecting-IP") ?? "";
    if (this.lastSent.has(address)) return reply(429);
    this.lastSent.set(address, now);

    this.messages = [...this.messages.slice(-(HISTORY_LIMIT - 1)), mutation];
    await this.ctx.storage.put("history", this.messages);
    this.broadcast("chat", publicMessage(mutation));
    return Response.json({ id: mutation.id }, { status: 201, headers: { "Cache-Control": "no-store" } });
  }

  webSocketClose(socket: WebSocket, code: number, reason: string) {
    try { socket.close(code, reason); } catch { /* Already closed. */ }
  }
}

const encoder = new TextEncoder();

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/chat" || pathname === "/api/chat/ws") {
      return env.CHAT.get(env.CHAT.idFromName("farewell-2")).fetch(request);
    }
    return reply(404);
  },
} satisfies ExportedHandler<Env>;
