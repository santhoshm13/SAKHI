import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/sessionUser', () => ({ getSessionUser: async () => null }));
vi.mock('@/lib/store', () => ({ readDoc: async () => [], writeDoc: async () => {} }));

import { isAdmin, parseAccount, staffHome } from '@/lib/senseAccess';

describe('Sense access', () => {
  it('admits only listed admins in production', () => {
    const env = { NODE_ENV: 'production', SAKHI_ADMIN_EMAILS: 'Boss@Sakhi.in, two@x.org' } as any;
    expect(isAdmin('boss@sakhi.in', env)).toBe(true);
    expect(isAdmin(' TWO@x.org ', env)).toBe(true);
    expect(isAdmin('someone@else.com', env)).toBe(false);
    expect(isAdmin('boss@sakhi.in', { NODE_ENV: 'production' } as any)).toBe(false);
  });

  it('sends only listed admins and added staff to a workspace', async () => {
    const env = { NODE_ENV: 'development', SAKHI_ADMIN_EMAILS: 'boss@sakhi.in' } as any;
    expect(await staffHome('Boss@Sakhi.in', env)).toBe('/admin');
    expect(await staffHome('woman@gmail.com', env)).toBeNull();
    expect(await staffHome('woman@gmail.com', { NODE_ENV: 'development' } as any)).toBeNull();
  });

  it('checks the organisation login form', () => {
    expect(parseAccount({ email: 'A@NGO.org ', org: 'Sneha', area: 'Khordha' })).toMatchObject({ email: 'a@ngo.org', org: 'Sneha', area: 'Khordha' });
    expect(parseAccount({ email: 'not-an-email', org: 'Sneha', area: 'Khordha' })).toBeTypeOf('string');
    expect(parseAccount({ email: 'a@ngo.org', org: 'S', area: 'Khordha' })).toBeTypeOf('string');
    expect(parseAccount(null)).toBeTypeOf('string');
  });
});
