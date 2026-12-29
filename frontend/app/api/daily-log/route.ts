import { wrongAccount } from "@/lib/syncOwner";
import { NextResponse } from 'next/server';
import { getOwner, readDoc, writeDoc, storeErrorResponse } from '@/lib/store';
import { syncPeriodStartFromLog } from '@/lib/sakhiTools';
import { addPainEvent } from '@/lib/painLog';

import { todayIso } from '@/lib/pregnancyWeeks';
// Parse boolean/string period indicator safely ("No" -> false, not Boolean("No") === true)
function resolveOnPeriod(raw: unknown, flow: string): boolean {
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') {
    const v = raw.trim().toLowerCase();
    if (v === 'yes' || v === 'true' || v === '1') return true;
    if (v === 'no' || v === 'false' || v === '0') return false;
  }
  return flow !== 'None';
}

function finiteNumber(raw: unknown, fallback: number): number {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

// POST: Save (or merge into) today's Her Mode daily log
async function handlePOST(request: Request) {
  try {
    const body = await request.json();
    const {
      log_date, logDate, onPeriod, on_period, flow_intensity, flowIntensity, cramps_severity, crampsSeverity,
      symptoms, mood, sleep_hours, sleepHours, weight, waterConsumed, exercised, warningSigns, notes,
    } = body;

    const owner = await getOwner();
    if (wrongAccount(request, owner)) return NextResponse.json({ error: "Account changed" }, { status: 409 });
    const logs = await readDoc<any[]>('daily_logs', [], owner);
    const list = Array.isArray(logs) ? logs : [];

    const dateToSave = String(logDate || log_date || todayIso());
    const dayStr = dateToSave.split('T')[0];
    const existing = list.find((l: any) => String(l?.log_date || '').startsWith(dayStr)) || {};
    const writeId = request.headers.get("X-Sakhi-Write");
    if (writeId && existing.checkin_ids?.includes(writeId)) {
      const cycleUpdate = await syncPeriodStartFromLog(owner, list, dayStr);
      return NextResponse.json({ success: true, log: existing, cycleUpdate });
    }
    const flow = flowIntensity || flow_intensity || existing.flow_intensity || 'None';
    const postedPain = crampsSeverity ?? cramps_severity;
    const hasPain = postedPain !== undefined && postedPain !== null && postedPain !== '';
    const sleep = finiteNumber(sleepHours ?? sleep_hours, existing.sleep_hours ?? 7.5);
    const rawOnPeriod = onPeriod !== undefined ? onPeriod : on_period;

    // Merge so fields logged earlier today (e.g. via chat) are not overwritten by defaults
    // A pain score is one report at this moment: the day keeps every report and its worst
    const base = hasPain ? addPainEvent(existing, finiteNumber(postedPain, 0), 'check-in') : existing;
    const entry = {
      ...base,
      ...(writeId && { checkin_ids: [...(existing.checkin_ids || []), writeId] }),
      log_date: existing.log_date || dateToSave,
      flow_intensity: flow,
      cramps_severity: hasPain ? base.cramps_severity : existing.cramps_severity ?? 0,
      symptoms: Array.isArray(symptoms) && symptoms.length > 0 ? symptoms : existing.symptoms || ['None'],
      mood: mood || existing.mood || 'Calm',
      sleep_hours: sleep,
      on_period: resolveOnPeriod(rawOnPeriod, flow),
      ...(weight !== undefined && weight !== null && weight !== '' && Number.isFinite(Number(weight))
        ? { weight: Number(weight) }
        : {}),
      ...(waterConsumed !== undefined ? { water_consumed: waterConsumed } : {}),
      ...(exercised !== undefined ? { exercised: Boolean(exercised) } : {}),
      ...(warningSigns !== undefined ? { warning_signs: warningSigns } : {}),
      ...(notes !== undefined ? { notes } : {}),
    };

    const next = [...list.filter((l: any) => !String(l?.log_date || '').startsWith(dayStr)), entry]
      .sort((a: any, b: any) => new Date(a.log_date).getTime() - new Date(b.log_date).getTime());
    await writeDoc('daily_logs', next, owner);
    // Real bleeding after a gap starts a new cycle, even if it came early or late
    const cycleUpdate = await syncPeriodStartFromLog(owner, next, dayStr);

    return NextResponse.json({ success: true, log: entry, cycleUpdate });
  } catch (error: any) {
    return storeErrorResponse(error, 'daily log');
  }
}

// Storage errors become a JSON 503 (her outbox retries) instead of a blind save
export async function POST(request: Request) {
  try {
    return await handlePOST(request);
  } catch (err) {
    return storeErrorResponse(err);
  }
}
