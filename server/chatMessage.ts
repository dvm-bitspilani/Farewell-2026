import { createHash, timingSafeEqual } from "node:crypto";
import { cheats } from "../src/data/cheats.ts";

export type ChatMessage = { id: string; text: string; ownerHash?: string };

const tokenPattern = /^[a-f0-9]{64}$/;
const messageIdPattern = /^[a-f0-9-]{36}$/;

function hash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function readChatMutation(value: unknown, deleting: boolean) {
  if (typeof value === "string" && !deleting) value = { text: value };
  if (!value || typeof value !== "object") return null;
  const { text, id, token } = value as Record<string, unknown>;
  if (token !== undefined && (typeof token !== "string" || !tokenPattern.test(token))) return null;
  const ownerHash = typeof token === "string" ? hash(token) : undefined;

  if (deleting) {
    if (!ownerHash || typeof id !== "string" || !messageIdPattern.test(id)) return null;
    return { id, ownerHash, text: "" };
  }

  const trimmed = typeof text === "string" ? text.trim() : "";
  if (!trimmed || trimmed.length > 250 || Object.hasOwn(cheats, trimmed.toUpperCase())) return null;
  return { id: crypto.randomUUID(), text: trimmed, ownerHash };
}

export function canDelete(message: ChatMessage, ownerHash: string | undefined) {
  return !!message.ownerHash && !!ownerHash &&
    timingSafeEqual(Buffer.from(message.ownerHash, "hex"), Buffer.from(ownerHash, "hex"));
}

export function publicMessage({ id, text }: ChatMessage) {
  return { id, text };
}
