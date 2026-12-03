import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getOwner, readDoc, storeErrorResponse, writeDoc, type Owner } from '@/lib/store';
import { isCode, itemId, normaliseCode, openRequest, type AshaLink } from '@/lib/asha';
import { readAshas, readDone, womanId } from '@/lib/ashaAccess';

export const dynamic = 'force-dynamic';

/**
 * Her link to an ASHA worker.
 *   GET                         -> { link, asha }  (asha: name, village, org; never the ASHA's email)
 *   PUT    { code, shareName }  -> join
 *   PATCH  { shareName }        -> change what her ASHA sees
 *   POST                        -> ask her ASHA for pads (one open request at a time)
 *   DELETE                      -> leave
 */
async function me(): Promise<Owner | null> {
  const owner = await getOwner();
  // Guests are never listed for an ASHA, so joining needs a signed-in account
  return owner.isGuest || !owner.email ? null : owner;
}

async function view(owner: Owner, link: AshaLink | null) {
  if (!link) return { link: null, asha: null };
  const asha = (await readAshas()).find(a => a.code === link.code);
  if (!asha) return { link: null, asha: null };
  const wid = womanId(owner.key);
  const done = await readDone(link.code);
  return {
    link: {
      ...link,
      requests: link.requests.slice(-3).map(r => ({ ...r, deliveredAt: done[itemId(wid, 'request', r.id)]?.at ?? null })),
      open: Boolean(openRequest(link, done, wid)),
    },
    asha: { name: asha.name, village: asha.village, org: asha.org },
  };
}

const readLink = (owner: Owner) => readDoc<AshaLink | null>('asha_link', null, owner);

export async function GET() {
  const owner = await me();
  if (!owner) return NextResponse.json({ error: 'signin' }, { status: 401 });
  return NextResponse.json(await view(owner, await readLink(owner)));
}

export async function PUT(req: Request) {
  const owner = await me();
  if (!owner) return NextResponse.json({ error: 'signin' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const code = normaliseCode(body?.code);
  if (!isCode(code) || !(await readAshas()).some(a => a.code === code)) return NextResponse.json({ error: 'badCode' }, { status: 400 });
  const link: AshaLink = { code, shareName: body?.shareName === true, joinedAt: new Date().toISOString(), requests: [] };
  try {
    await writeDoc('asha_link', link, owner);
  } catch (err) { return storeErrorResponse(err); }
  return NextResponse.json(await view(owner, link));
}

export async function PATCH(req: Request) {
  const owner = await me();
  if (!owner) return NextResponse.json({ error: 'signin' }, { status: 401 });
  const link = await readLink(owner);
  if (!link) return NextResponse.json({ error: 'notLinked' }, { status: 404 });
  const body = await req.json().catch(() => null);
  const next = { ...link, shareName: body?.shareName === true };
  try {
    await writeDoc('asha_link', next, owner);
  } catch (err) { return storeErrorResponse(err); }
  return NextResponse.json(await view(owner, next));
}

export async function POST() {
  const owner = await me();
  if (!owner) return NextResponse.json({ error: 'signin' }, { status: 401 });
  const link = await readLink(owner);
  if (!link) return NextResponse.json({ error: 'notLinked' }, { status: 404 });
  // One open request at a time, so a double tap never asks twice
  if (openRequest(link, await readDone(link.code), womanId(owner.key))) return NextResponse.json(await view(owner, link));
  const next = { ...link, requests: [...link.requests, { id: randomUUID().slice(0, 8), at: new Date().toISOString() }].slice(-20) };
  try {
    await writeDoc('asha_link', next, owner);
  } catch (err) { return storeErrorResponse(err); }
  return NextResponse.json(await view(owner, next));
}

export async function DELETE() {
  const owner = await me();
  if (!owner) return NextResponse.json({ error: 'signin' }, { status: 401 });
  try {
    await writeDoc('asha_link', null, owner);
  } catch (err) { return storeErrorResponse(err); }
  return NextResponse.json({ link: null, asha: null });
}
