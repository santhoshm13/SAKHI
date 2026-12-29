"use client";
import { createSaveQueue } from "./saveQueue";

export const OUTBOX_EVENT = "sakhi-outbox";
const queue = createSaveQueue<Response>({
  lock: async work => navigator.locks ? await navigator.locks.request("sakhi-outbox", work) : await work(),
  read: async key => localStorage.getItem(key),
  write: async (key, value) => localStorage.setItem(key, value),
  changed: (pending, failed) => window.dispatchEvent(new CustomEvent(OUTBOX_EVENT, { detail: { pending, failed } })),
  async deliver({ url, method, body, id }, owner) {
    if (!navigator.onLine) return { status: 0 };
    const value = await fetch(url, { method, body, headers: {
      "Content-Type": "application/json", "X-Sakhi-Write": id,
      ...(owner && { "X-Sakhi-Owner": owner }),
    } });
    if (value.ok && !value.headers.get("content-type")?.includes("application/json")) return { status: 503 };
    return { status: value.status, value };
  },
});

export const identifyOutbox = queue.identify;
export const flushOutbox = queue.flush;
export async function sendOrQueue(url: string, method: "POST" | "PUT", body: unknown) {
  const result = await queue.send(url, method, body);
  return { ok: result.ok, queued: result.queued, res: result.value };
}
