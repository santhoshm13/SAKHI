import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch, ApiError } from "./api";
import { createSaveQueue } from "./shared/saveQueue";

type Listener = (pending: number, failed: boolean) => void;
const listeners = new Set<Listener>();
export function onOutboxChange(fn: Listener) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

const queue = createSaveQueue<unknown>({
  read: key => AsyncStorage.getItem(key),
  write: (key, value) => AsyncStorage.setItem(key, value),
  changed: (count, failed) => listeners.forEach(fn => fn(count, failed)),
  async deliver({ url, method, body, id }, owner) {
    try {
      const value = await apiFetch(url, { method, body, headers: {
        "X-Sakhi-Write": id, ...(owner && { "X-Sakhi-Owner": owner }),
      } });
      return { status: 200, value };
    } catch (e) {
      return { status: e instanceof ApiError ? e.status : 0 };
    }
  },
});
export const identifyOutbox = queue.identify;
export const flushOutbox = queue.flush;
export async function sendOrQueue<T = unknown>(url: string, method: "POST" | "PUT", body: unknown) {
  const result = await queue.send(url, method, body);
  return { ok: result.ok, queued: result.queued, data: result.value as T | undefined };
}
