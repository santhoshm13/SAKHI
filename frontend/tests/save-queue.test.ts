import { expect, it, vi } from "vitest";
import { createSaveQueue } from "@/lib/saveQueue";
import { syncId, wrongAccount } from "@/lib/syncOwner";

function fixture() {
  const db = new Map<string, string>();
  const deliver = vi.fn(async (_item: { body: string; id: string }, _id: string) => ({ status: 0 }));
  const adapter = {
    read: async (key: string) => db.get(key) ?? null,
    write: vi.fn(async (key: string, value: string) => { db.set(key, value); }),
    changed: vi.fn(), deliver,
  };
  const queue = createSaveQueue(adapter);
  queue.identify("a");
  return { db, adapter, queue, deliver };
}

it("survives restart, account switching, expired sessions and transient errors", async () => {
  const { queue, adapter, deliver } = fixture();
  expect(await queue.send("/api/daily-log", "POST", { pain: 2 })).toMatchObject({ ok: true, queued: true });
  const restarted = createSaveQueue(adapter);
  restarted.identify("b");
  expect(await restarted.flush()).toBe(0);
  expect(deliver).toHaveBeenCalledTimes(1);
  restarted.identify("a");
  for (const status of [401, 429, 500, 503]) {
    deliver.mockResolvedValueOnce({ status });
    expect(await restarted.flush()).toBe(1);
  }
  deliver.mockResolvedValue({ status: 200 });
  await Promise.all([restarted.flush(), restarted.flush()]);
  expect(deliver).toHaveBeenCalledTimes(6);
  expect(new Set(deliver.mock.calls.map(([item]) => item.id)).size).toBe(1);
  expect(adapter.changed).toHaveBeenLastCalledWith(0, false);
});

it("does not acknowledge a failed local write", async () => {
  const { queue, adapter } = fixture();
  adapter.write.mockRejectedValueOnce(new Error("quota"));
  expect(await queue.send("/api/daily-log", "POST", {})).toMatchObject({ ok: false, queued: false });
  expect(adapter.changed).toHaveBeenLastCalledWith(0, true);
});

it("keeps ordered logs and only the newest document without truncating at 200", async () => {
  const { queue, deliver } = fixture();
  await queue.send("/api/user-doc/test", "PUT", 1);
  await Promise.all(Array.from({ length: 201 }, (_, i) => queue.send("/api/daily-log", "POST", i)));
  await queue.send("/api/user-doc/test", "PUT", 2);
  deliver.mockClear().mockResolvedValue({ status: 200 });
  expect(await queue.flush()).toBe(0);
  expect(deliver.mock.calls.map(([item]) => JSON.parse(item.body))).toEqual([...Array.from({ length: 201 }, (_, i) => i), 2]);
});

it("guards delayed saves when a session changes", () => {
  const owner = { key: "guest:sample" };
  const req = new Request("https://example.test", { headers: { "X-Sakhi-Owner": syncId(owner) } });
  expect(wrongAccount(req, owner)).toBe(false);
  expect(wrongAccount(req, { key: "user:another" })).toBe(true);
});
