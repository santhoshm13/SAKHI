import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { readDocsForAllOwners } from "@/lib/store";
import { RANGES, simulatedDistrict, snapshot, totals, type Range } from "@/lib/sense";

export const dynamic = "force-dynamic";

/** Live totals need SAKHI_SENSE_KEY (sent as x-sense-key). Without it set, only local development may read them. */
function allowed(req: Request) {
  const key = process.env.SAKHI_SENSE_KEY;
  if (!key) return process.env.NODE_ENV !== "production";
  const given = Buffer.from(req.headers.get("x-sense-key") || "");
  const want = Buffer.from(key);
  return given.length === want.length && timingSafeEqual(given, want);
}

/** Team and test accounts to leave out of live totals: SAKHI_SENSE_EXCLUDE="a@x.com,b@y.com" */
function excluded(): Set<string> {
  return new Set((process.env.SAKHI_SENSE_EXCLUDE || "").split(",").map(e => `user:${e.trim().toLowerCase()}`).filter(k => k !== "user:"));
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const source = params.get("source") === "live" ? "live" : "demo";
  const asked = Number(params.get("range"));
  const range: Range = (RANGES as readonly number[]).includes(asked) ? (asked as Range) : 30;
  const generatedAt = new Date().toISOString();

  if (source === "demo") {
    const { district, villages } = simulatedDistrict(range);
    return NextResponse.json({
      source, simulated: true, generatedAt, district, villages,
      viewer: { org: "Demo NGO (simulated)", role: "programCoordinator", area: "Simulated district" },
    });
  }

  if (!allowed(req)) return NextResponse.json({ error: "key" }, { status: 401 });
  try {
    const skip = excluded();
    const owners = await readDocsForAllOwners(["her_profile", "daily_logs", "cycle_history", "hygiene", "lab_results", "tablets", "preg_profile"]);
    // Signed-in women only (no guest visitors), with a profile or at least one check-in
    const women = owners
      .filter(o => o.owner.startsWith("user:") && !skip.has(o.owner))
      .filter(o => o.docs.her_profile || (Array.isArray(o.docs.daily_logs) && o.docs.daily_logs.length))
      .map(o => snapshot(o.docs));
    return NextResponse.json({
      source, simulated: false, generatedAt, district: totals(women, { range, protect: true }), villages: [],
      viewer: { org: process.env.SAKHI_SENSE_ORG || "SAKHI team", role: "administrator", area: "All SAKHI users" },
    });
  } catch (err: any) {
    console.error("[sense] live totals failed:", err?.message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
