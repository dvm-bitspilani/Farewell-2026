import { cheats } from "../src/data/cheats.ts";

export type ChatMessage = { id: string; text: string; ownerHash?: string };

const tokenPattern = /^[a-f0-9]{64}$/;
const messageIdPattern = /^[a-f0-9-]{36}$/;
const encoder = new TextEncoder();

async function hash(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(token));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function readChatMutation(value: unknown, deleting: boolean): Promise<ChatMessage | null> {
  if (typeof value === "string" && !deleting) value = { text: value };
  if (!value || typeof value !== "object") return null;
  const { text, id, token } = value as Record<string, unknown>;
  if (token !== undefined && (typeof token !== "string" || !tokenPattern.test(token))) return null;
  const ownerHash = typeof token === "string" ? await hash(token) : undefined;

  if (deleting) {
    if (!ownerHash || typeof id !== "string" || !messageIdPattern.test(id)) return null;
    return { id, ownerHash, text: "" };
  }

  const trimmed = typeof text === "string" ? text.trim() : "";
  if (!trimmed || trimmed.length > 250 || Object.hasOwn(cheats, trimmed.toUpperCase())) return null;
  return { id: crypto.randomUUID(), text: trimmed, ownerHash };
}

export function canDelete(message: ChatMessage, ownerHash: string | undefined) {
  if (!message.ownerHash || !ownerHash) return false;
  const a = encoder.encode(message.ownerHash);
  const b = encoder.encode(ownerHash);
  return a.byteLength === b.byteLength && crypto.subtle.timingSafeEqual(a, b);
}

export function publicMessage({ id, text }: ChatMessage) {
  return { id, text };
}
