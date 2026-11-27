import type { IncomingMessage, ServerResponse } from "node:http";
import { canDelete, publicMessage, readChatMutation, type ChatMessage } from "./chatMessage.ts";

const HISTORY_LIMIT = 50;
const CLIENT_LIMIT = 150;
const MAX_BODY_BYTES = 2048;

export function createChat() {
  const messages: ChatMessage[] = [];
  const clients = new Set<ServerResponse>();
  const lastSent = new Map<string, number>();

  const send = (res: ServerResponse, status: number) => {
    res.writeHead(status, { "Cache-Control": "no-store" }).end();
  };

  const event = (name: string, data: unknown) =>
    `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;

  const broadcast = (name: string, data: unknown) => {
    const payload = event(name, data);
    for (const client of clients) {
      if (!client.write(payload)) client.destroy();
    }
  };

  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = req.url?.split("?")[0];
    if (path !== "/api/chat" && path !== "/api/chat/events") {
      next();
      return;
    }

    if (path === "/api/chat/events" && req.method === "GET") {
      if (clients.size >= CLIENT_LIMIT) {
        send(res, 503);
        return;
      }
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      });
      res.write(event("history", messages.map(publicMessage)));
      clients.add(res);
      const heartbeat = setInterval(() => {
        if (!res.write(": heartbeat\n\n")) res.destroy();
      }, 20_000);
      res.once("close", () => {
        clearInterval(heartbeat);
        clients.delete(res);
      });
      return;
    }

    const deleting = req.method === "DELETE";
    if (path !== "/api/chat" || (req.method !== "POST" && !deleting)) {
      send(res, 405);
      return;
    }

    if (req.headers["content-type"]?.split(";")[0] !== "application/json" ||
        req.headers["sec-fetch-site"] === "cross-site") {
      send(res, 415);
      return;
    }

    let body = "";
    req.setEncoding("utf8");

    try {
      for await (const chunk of req) {
        body += chunk;
        if (Buffer.byteLength(body) > MAX_BODY_BYTES) {
          send(res, 413);
          return;
        }
      }
      const mutation = readChatMutation(JSON.parse(body), deleting);
      if (!mutation) {
        send(res, 400);
        return;
      }

      if (deleting) {
        const index = messages.findIndex(message => message.id === mutation.id);
        if (index < 0 || !canDelete(messages[index], mutation.ownerHash)) {
          send(res, index < 0 ? 404 : 403);
          return;
        }
        messages.splice(index, 1);
        broadcast("delete", mutation.id);
        send(res, 204);
        return;
      }

      const now = Date.now();
      for (const [key, time] of lastSent) {
        if (now - time >= 800) lastSent.delete(key);
      }
      const address = req.socket.remoteAddress ?? "";
      if (lastSent.has(address)) {
        send(res, 429);
        return;
      }
      lastSent.set(address, now);

      messages.push(mutation);
      if (messages.length > HISTORY_LIMIT) messages.shift();
      broadcast("chat", publicMessage(mutation));
      res.writeHead(201, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify({ id: mutation.id }));
    } catch {
      if (!res.headersSent && !res.destroyed) send(res, 400);
    }
  };
}
