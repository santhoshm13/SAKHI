import { NextResponse } from 'next/server';
import { senseAccess } from '@/lib/senseAccess';
import { parseAsha } from '@/lib/asha';
import { newCode, readAshas, writeAshas } from '@/lib/ashaAccess';
import { storeErrorResponse } from '@/lib/store';

export const dynamic = 'force-dynamic';

/** Organisation staff manage their own ASHA workers; the SAKHI admin sees every organisation's. */
async function staff() {
  const access = await senseAccess();
  if ('status' in access) return { res: NextResponse.json({ error: access.status === 401 ? 'signin' : 'noAccess' }, { status: access.status }) };
  const v = access.viewer;
  return { viewer: v, mine: (list: Awaited<ReturnType<typeof readAshas>>) => v.role === 'administrator' ? list : list.filter(a => a.org === v.org) };
}

export async function GET() {
  const s = await staff();
  if (s.res) return s.res;
  return NextResponse.json({ ashas: s.mine(await readAshas()), org: s.viewer.org });
}

export async function POST(req: Request) {
  const s = await staff();
  if (s.res) return s.res;
  const list = await readAshas();
  const asha = parseAsha(await req.json().catch(() => null), s.viewer.org, await newCode(list));
  if (typeof asha === 'string') return NextResponse.json({ error: asha }, { status: 400 });
  const existing = list.find(a => a.email === asha.email);
  // One login per ASHA: another organisation's ASHA can't be taken over by re-adding her email
  if (existing && s.mine([existing]).length === 0) return NextResponse.json({ error: 'This email already belongs to another organisation.' }, { status: 409 });
  // Re-adding her keeps her code, so women already linked stay linked
  const saved = existing ? { ...asha, code: existing.code, createdAt: existing.createdAt } : asha;
  try {
    await writeAshas([...list.filter(a => a.email !== asha.email), saved]);
  } catch (err) { return storeErrorResponse(err); }
  return NextResponse.json({ ashas: s.mine(await readAshas()) });
}

export async function DELETE(req: Request) {
  const s = await staff();
  if (s.res) return s.res;
  const email = (new URL(req.url).searchParams.get('email') || '').toLowerCase();
  const list = await readAshas();
  const target = list.find(a => a.email === email);
  if (!target || s.mine([target]).length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    await writeAshas(list.filter(a => a.email !== email));
  } catch (err) { return storeErrorResponse(err); }
  return NextResponse.json({ ashas: s.mine(await readAshas()) });
}
