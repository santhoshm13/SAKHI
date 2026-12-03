import { NextResponse } from 'next/server';
import { readDocsForAllOwners, storeErrorResponse } from '@/lib/store';
import { snapshot } from '@/lib/sense';
import { buildToday, type AshaLink, type LinkedWoman, type Reason, REASONS } from '@/lib/asha';
import { ashaAccess, readDone, womanId, writeDone } from '@/lib/ashaAccess';

export const dynamic = 'force-dynamic';

const KINDS = ['her_profile', 'daily_logs', 'cycle_history', 'hygiene', 'lab_results', 'tablets', 'asha_link'] as const;

/** The women who joined this ASHA. Names only travel for women who chose to share them. */
async function linkedWomen(code: string): Promise<LinkedWoman[]> {
  // shortcut: reads every owner's documents, like Sense; filter by code in SQL past a few thousand users
  const owners = await readDocsForAllOwners([...KINDS]);
  return owners
    .filter(o => o.owner.startsWith('user:') && (o.docs.asha_link as AshaLink | null)?.code === code)
    .map(o => {
      const link = o.docs.asha_link as AshaLink;
      const name = String(o.docs.her_profile?.preferred_name || o.docs.her_profile?.name || '').trim().slice(0, 60) || null;
      return { wid: womanId(o.owner), name, link: { ...link, requests: Array.isArray(link.requests) ? link.requests : [] }, snap: snapshot(o.docs) };
    });
}

async function load() {
  const access = await ashaAccess();
  if ('status' in access) return { res: NextResponse.json({ error: access.status === 401 ? 'signin' : 'noAccess' }, { status: access.status }) };
  const { asha } = access;
  const [women, done] = await Promise.all([linkedWomen(asha.code), readDone(asha.code)]);
  return { asha, done, today: buildToday(women, done) };
}

export async function GET() {
  try {
    const r = await load();
    if (r.res) return r.res;
    const { asha, today } = r;
    return NextResponse.json({ asha: { name: asha.name, village: asha.village, org: asha.org, code: asha.code, email: asha.email }, today, generatedAt: new Date().toISOString() });
  } catch (err: any) {
    console.error('[asha] today failed:', err?.message);
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}

/** Mark one item done: { id }. Only ids on her current list are accepted. */
export async function POST(req: Request) {
  try {
    const r = await load();
    if (r.res) return r.res;
    const body = await req.json().catch(() => null);
    const item = r.today.items.find(i => i.id === body?.id);
    if (!item || !REASONS.includes(item.reason as Reason)) return NextResponse.json({ error: 'notFound' }, { status: 404 });
    const done = { ...r.done, [item.id]: { at: new Date().toISOString(), reason: item.reason, ...(item.packs ? { packs: item.packs } : {}) } };
    await writeDone(r.asha.code, done);
    const after = await load();
    if (after.res) return after.res;
    return NextResponse.json({ today: after.today });
  } catch (err) {
    return storeErrorResponse(err);
  }
}
