import { beforeEach, expect, it, vi } from "vitest";
import { syncId } from "@/lib/syncOwner";
import { checkInLog } from "@/lib/momCheckIn";
import { POST as pregnancy } from "@/app/api/pregnancy-log/route";
import { POST as daily } from "@/app/api/daily-log/route";

const state = vi.hoisted(() => ({ rows: [] as any[], owner: { key: "guest:sample" } }));
vi.mock("@/lib/store", () => ({
  getOwner: async () => state.owner,
  readDoc: async () => state.rows,
  writeDoc: async (_kind: string, rows: any[]) => { state.rows = rows; },
  storeErrorResponse: (err: Error) => { throw err; },
}));
vi.mock("@/lib/sakhiTools", () => ({ syncPeriodStartFromLog: async () => null }));

function request(body: unknown, owner = state.owner) {
  return new Request("https://example.test", {
    method: "POST", body: JSON.stringify(body),
    headers: { "X-Sakhi-Owner": syncId(owner), "X-Sakhi-Write": "retry-1" },
  });
}
beforeEach(() => { state.rows = []; });

it("merges a maternal category report without changing a measured value", async () => {
  const report = checkInLog({ movement: "less", bp: "high", sugar: "unmeasured" }, ["vision"], 32);
  state.rows = [{ log_date: report.log_date, blood_pressure_systolic: 135, baby_movement: 4 }];
  const response = await pregnancy(request(report));
  expect(response.status).toBe(200);
  expect(state.rows[0]).toMatchObject({
    blood_pressure_systolic: 135, blood_sugar: null, baby_movement: 4,
    reported_movement: "less", reported_bp: "high", symptoms: ["Vision Changes"],
  });
});

it("does not duplicate pain events after losing a response", async () => {
  const body = { log_date: "2026-01-08", cramps_severity: 6 };
  expect((await daily(request(body))).status).toBe(200);
  expect((await daily(request(body))).status).toBe(200);
  expect(state.rows).toHaveLength(1);
  expect(state.rows[0].pain_events).toHaveLength(1);
});

it("refuses replay into a different account", async () => {
  for (const post of [daily, pregnancy]) {
    expect((await post(request({}, { key: "guest:different" }))).status).toBe(409);
  }
  expect(state.rows).toEqual([]);
});
