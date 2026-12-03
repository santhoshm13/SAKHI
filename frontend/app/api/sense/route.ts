import { NextResponse } from "next/server";
import { readDocsForAllOwners } from "@/lib/store";
import { MIN_GROUP, RANGES, simulatedDistrict, snapshot, totals, type Range } from "@/lib/sense";
import { senseAccess } from "@/lib/senseAccess";
import { literacyIndex } from "@/lib/literacy";

export const dynamic = "force-dynamic";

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

  const access = await senseAccess();
  if ("status" in access) return NextResponse.json({ error: access.status === 401 ? "signin" : "noAccess" }, { status: access.status });
  try {
    const skip = excluded();
    const owners = await readDocsForAllOwners(["her_profile", "daily_logs", "cycle_history", "hygiene", "lab_results", "tablets", "preg_profile", "mood_checks", "weight_log", "her_goal", "chat_her", "literacy", "asha_link"]);
    // Signed-in women only (no guest visitors), with a profile or at least one check-in
    const included = owners
      // shortcut: every organisation sees all SAKHI users; scope by area once women can join an organisation's program
      .filter(o => o.owner.startsWith("user:") && !skip.has(o.owner))
      .filter(o => o.docs.her_profile || (Array.isArray(o.docs.daily_logs) && o.docs.daily_logs.length));
    const women = included.map(o => snapshot(o.docs));
    const literacy = literacyIndex(included.map(o => o.docs.literacy), MIN_GROUP);
    return NextResponse.json({
      source, simulated: false, generatedAt, district: totals(women, { range, protect: true, literacy }), villages: [],
      viewer: access.viewer,
    });
  } catch (err: any) {
    console.error("[sense] live totals failed:", err?.message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
