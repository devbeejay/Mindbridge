import { useCallback } from 'react';

import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { accountService, buildExport, exportFileName, summarizeExport, type DeletionRequest } from '@/services/account';
import { authService } from '@/services/auth';
import { deviceStore, type KeyValueStore } from '@/services/storage/keyValueStore';
import { clearPersonalData, readPersonalData, writePersonalData } from '@/services/storage/localData';

/** Account actions for Flow 8. Each one leaves the app in a consistent state before it resolves. */
export function useAccountActions(store: KeyValueStore = deviceStore) {
  const { user, reset, complete } = useOnboarding();

  /** Sign out. With `removeData`, everything personal is wiped from this phone too. */
  const signOut = useCallback(
    async ({ removeData }: { removeData: boolean }) => {
      if (removeData) await clearPersonalData(store);
      await authService.signOut();
      reset({ keepAnswers: !removeData });
    },
    [store, reset],
  );

  /**
   * Starts deletion with the 14-day recovery window, then signs out and wipes
   * this phone. Anonymous accounts are deleted straight away.
   */
  const deleteAccount = useCallback(async (): Promise<DeletionRequest> => {
    if (!user) throw new Error('Not signed in');
    const snapshot = await readPersonalData(store);
    const request = await accountService.requestDeletion(user, snapshot);
    await clearPersonalData(store);
    await authService.signOut();
    reset();
    return request;
  }, [store, user, reset]);

  /** Cancels a pending deletion and puts the account's data back on this phone. */
  const restoreAccount = useCallback(async () => {
    if (!user) throw new Error('Not signed in');
    const data = await accountService.restore(user);
    await writePersonalData(store, data);
    complete();
  }, [store, user, complete]);

  /** Builds the export document from everything personal on this phone. */
  const prepareExport = useCallback(async () => {
    const doc = buildExport(user, await readPersonalData(store));
    const json = JSON.stringify(doc, null, 2);
    return { json, fileName: exportFileName(), summary: summarizeExport(doc, json) };
  }, [store, user]);

  return { signOut, deleteAccount, restoreAccount, prepareExport };
}
