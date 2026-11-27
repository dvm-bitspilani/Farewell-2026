import type { IncomingMessage, ServerResponse } from "node:http";
import { cheats } from "../src/data/cheats.ts";

const HISTORY_LIMIT = 50;
const CLIENT_LIMIT = 150;
const MAX_BODY_BYTES = 2048;

type Message = { id: string; text: string };

export function createChat() {
  const messages: Message[] = [];
  const clients = new Set<ServerResponse>();
  const lastSent = new Map<string, number>();

  const send = (res: ServerResponse, status: number) => {
    res.writeHead(status, { "Cache-Control": "no-store" }).end();
  };

  const broadcast = (name: string, data: Message | Message[]) =>
    `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;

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
      res.write(broadcast("history", messages));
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

    if (path !== "/api/chat" || req.method !== "POST") {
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
      const value: unknown = JSON.parse(body);
      const text = typeof value === "string" ? value.trim() : "";
      if (!text || text.length > 250 || Object.hasOwn(cheats, text.toUpperCase())) {
        send(res, 400);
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

      const message = { id: crypto.randomUUID(), text };
      messages.push(message);
      if (messages.length > HISTORY_LIMIT) messages.shift();
      const event = broadcast("chat", message);
      for (const client of clients) {
        if (!client.write(event)) client.destroy();
      }
      send(res, 201);
    } catch {
      if (!res.headersSent && !res.destroyed) send(res, 400);
    }
  };
}
