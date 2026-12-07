import type { AuthUser } from '@/services/auth';
import { createMemoryStore } from '@/services/storage/keyValueStore';

import { buildExport, summarizeExport } from '../dataExport';
import { createMockAccountService } from '../mockAccountService';

const email = (id: string): AuthUser => ({ id, method: 'email', email: 'Ada@Example.com', isAnonymous: false, isNewUser: false });
const anon: AuthUser = { id: 'a1', method: 'anonymous', isAnonymous: true, isNewUser: true };

describe('mock account service', () => {
  const day = 24 * 60 * 60 * 1000;
  let now = new Date('2026-12-06T10:00:00Z');
  const clock = () => now;

  beforeEach(() => {
    now = new Date('2026-12-06T10:00:00Z');
  });

  it('holds data for 14 days and restores it on the next sign-in, whatever the session id', async () => {
    const service = createMockAccountService(createMemoryStore(), clock);
    const request = await service.requestDeletion(email('s1'), { 'mindbridge.journal.v1': ['x'] });
    expect(request.recoverUntil).toBe('2026-12-20T10:00:00.000Z');
    expect(request.purgeBy).toBe('2027-01-05T10:00:00.000Z');

    now = new Date(now.getTime() + 13 * day);
    expect(await service.findPendingDeletion(email('s2'))).not.toBeNull();
    expect(await service.restore(email('s2'))).toEqual({ 'mindbridge.journal.v1': ['x'] });
    expect(await service.findPendingDeletion(email('s3'))).toBeNull();
  });

  it('forgets the account after the recovery window', async () => {
    const service = createMockAccountService(createMemoryStore(), clock);
    await service.requestDeletion(email('s1'), {});
    now = new Date(now.getTime() + 14 * day + 1);
    expect(await service.findPendingDeletion(email('s2'))).toBeNull();
    await expect(service.restore(email('s2'))).rejects.toThrow();
  });

  it('deletes anonymous accounts straight away', async () => {
    const service = createMockAccountService(createMemoryStore(), clock);
    const request = await service.requestDeletion(anon, { 'mindbridge.journal.v1': ['x'] });
    expect(request.recoverUntil).toBeNull();
    expect(await service.findPendingDeletion(anon)).toBeNull();
  });
});

describe('data export', () => {
  it('names known sections, keeps unknown ones and counts entries', () => {
    const doc = buildExport(
      email('s1'),
      {
        'mindbridge.checkins.v1': [{}, {}],
        'mindbridge.journal.v1': [{}],
        'mindbridge.safetyPlan.v1': { steps: [] },
      },
      new Date('2026-12-06T10:00:00Z'),
    );
    expect(Object.keys(doc.data).sort()).toEqual(['checkIns', 'journalEntries', 'safetyPlan.v1']);
    expect(doc.account).toEqual({ signInMethod: 'email', anonymous: false, email: 'Ada@Example.com' });
    const json = JSON.stringify(doc);
    expect(summarizeExport(doc, json)).toMatchObject({ checkIns: 2, journalEntries: 1, sections: 3 });
  });
});
