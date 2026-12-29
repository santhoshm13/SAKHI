import { NextResponse } from 'next/server';
import { getOwner, readDoc, storageMode } from '@/lib/store';
import { syncId } from "@/lib/syncOwner";
import { staffHome } from '@/lib/senseAccess';

// GET: lightweight "who am I" for client components (name, which modes are set
// up, consent status). Health data cookies are httpOnly, so the browser can no
// longer read them directly.
export async function GET() {
  try {
    const owner = await getOwner();
    const [her, preg, consent, preferences, storage, staff] = await Promise.all([
      readDoc<any>('her_profile', null, owner),
      readDoc<any>('preg_profile', null, owner),
      readDoc<any>('consent', null, owner),
      readDoc<any>('preferences', null, owner),
      storageMode(),
      owner.isGuest || !owner.email ? null : staffHome(owner.email),
    ]);
    return NextResponse.json({
      authenticated: !owner.isGuest,
      syncId: syncId(owner),
      userId: owner.userId || null,
      userUuid: owner.userUuid || null,
      email: owner.email || null,
      name: preg?.preferred_name || her?.preferred_name || owner.name?.split(' ')[0] || '',
      hasHerProfile: Boolean(her),
      hasMomProfile: Boolean(preg && preg.preferred_name),
      consent: consent || null,
      preferences: preferences || null,
      storage,
      // NGO staff and master admins land on their workspace instead of the women's dashboard
      staffHome: staff,
    });
  } catch (err: any) {
    console.error('/api/me error:', err);
    return NextResponse.json({ error: 'Failed to load user' }, { status: 500 });
  }
}
