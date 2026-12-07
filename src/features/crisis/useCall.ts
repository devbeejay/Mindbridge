import { router } from 'expo-router';
import { useCallback } from 'react';

import { launcher } from '@/services/crisis';
import type { Helpline } from '@/config/helplines';

import { markCallStarted } from './callFollowUp';

/** Opens the dialler for a line, or the "call failed" state if the device can't call. */
export function useCall() {
  return useCallback(async (line: Helpline) => {
    const result = await launcher.call(line.dial);
    if (result === 'opened') markCallStarted(line.id);
    else router.push({ pathname: '/crisis/call-status', params: { state: 'failed', line: line.id } });
    return result;
  }, []);
}
