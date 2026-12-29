// GENERATED from frontend/lib/saveQueue.ts by scripts/sync-shared.mjs. Do not edit here.
type Method = "POST" | "PUT";
type Item = { url: string; method: Method; body: string; id: string };
interface Delivery<T> { status: number; value?: T }
interface Adapter<T> {
  lock?: <R>(work: () => Promise<R>) => Promise<R>;
  read: (key: string) => Promise<string | null>;
  write: (key: string, value: string) => Promise<void>;
  deliver: (item: Item, owner: string) => Promise<Delivery<T>>;
  changed: (pending: number, failed: boolean) => void;
}
const temporary = (status: number) => !status || [408, 429].includes(status) || status >= 500;

// Serialize enqueue and replay so a slow response cannot erase a more recent edit.
// Only the account that created a queue can drain it. Never adopt legacy unowned data.
export function createSaveQueue<T>(adapter: Adapter<T>) {
  let owner = "";
  let tail = Promise.resolve();
  function serialize<R>(work: () => Promise<R>) {
    const task = tail.then(() => adapter.lock ? adapter.lock(work) : work());
    tail = task.then(() => {}, () => {});
    return task;
  }
  const key = (id: string) => "sakhi_outbox_" + id;
  async function load(id: string): Promise<Item[]> {
    const items = JSON.parse((await adapter.read(key(id))) ?? "[]");
    if (!Array.isArray(items)) throw new Error("Invalid queue");
    return items;
  }
  async function store(id: string, items: Item[]) {
    await adapter.write(key(id), JSON.stringify(items));
    if (id === owner) adapter.changed(items.length, false);
  }
  async function deliver(item: Item, id: string): Promise<Delivery<T>> {
    try { return await adapter.deliver(item, id); }
    catch { return { status: 0 }; }
  }
  function send(url: string, method: Method, body: unknown) {
    const id = owner;
    const item = { url, method, body: JSON.stringify(body), id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2) };
    return serialize(async () => {
      let items: Item[] = [];
      try {
        if (id) items = await load(id);
        if (owner !== id) return { ok: false, queued: false };
        if (!items.length) {
          const result = await deliver(item, id);
          if (!temporary(result.status)) {
            const ok = result.status >= 200 && result.status < 300;
            if (owner === id) adapter.changed(0, !ok);
            return { ok, queued: false, value: result.value };
          }
        }
        if (!id || owner !== id) throw new Error("Account unavailable");
        if (method === "PUT") items = items.filter(i => i.method !== "PUT" || i.url !== url);
        await store(id, [...items, item]);
        return { ok: true, queued: true };
      } catch {
        if (id === owner) adapter.changed(items.length, true);
        return { ok: false, queued: false };
      }
    });
  }
  function flush() {
    const id = owner;
    return serialize(async () => {
      if (!id || owner !== id) return 0;
      let items: Item[] = [];
      try {
        items = await load(id);
        if (owner === id && items.length) adapter.changed(items.length, false);
        while (items.length && owner === id) {
          const { status } = await deliver(items[0], id);
          if (status < 200 || status >= 300) {
            if (owner === id) adapter.changed(items.length, !temporary(status));
            break;
          }
          if (owner !== id) break;
          const remaining = items.slice(1);
          await store(id, remaining);
          items = remaining;
        }
      } catch {
        if (owner === id) adapter.changed(items.length, true);
      }
      return items.length;
    });
  }
  function identify(id: string) {
    if (id !== owner) {
      owner = id;
      adapter.changed(0, false);
    }
  }
  return { send, flush, identify };
}
