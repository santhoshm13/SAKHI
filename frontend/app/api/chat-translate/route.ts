import { NextResponse } from 'next/server';
import { getOwner } from '@/lib/store';
import { clientKey, rateLimit } from '@/lib/rateLimit';
import { translateChatMessages, type TranslateItem } from '@/lib/chat/translate';

const MAX_ITEMS = 40;

export async function POST(req: Request) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const targetLang = typeof body.targetLang === 'string' ? body.targetLang.trim().slice(0, 16) : '';
  if (!targetLang) {
    return NextResponse.json({ error: 'targetLang is required' }, { status: 400 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ translations: {}, engine: 'none' });
  }

  const items: TranslateItem[] = body.items
    .slice(0, MAX_ITEMS)
    .filter((it: any) => it && typeof it.key === 'string' && typeof it.text === 'string' && it.text.trim())
    .map((it: any) => ({
      key: String(it.key).slice(0, 4096),
      role: it.role === 'assistant' ? 'assistant' : 'user',
      text: String(it.text).slice(0, 4000),
    }));

  if (items.length === 0) {
    return NextResponse.json({ translations: {}, engine: 'none' });
  }

  try {
    const owner = await getOwner();
    const limit = rateLimit(`chat-tx:${clientKey(req, owner.key)}`, 40, 60_000);
    if (!limit.ok) {
      return NextResponse.json(
        { error: 'Too many translation requests', translations: {} },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } }
      );
    }

    const result = await translateChatMessages({ items, targetLang, owner });
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[chat-translate] error:', error?.message);
    return NextResponse.json({ error: 'Translation failed', translations: {} }, { status: 500 });
  }
}
