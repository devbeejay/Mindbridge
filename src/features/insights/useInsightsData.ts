import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { FREE_TRENDS, trendAccess, type TrendAccess, type TrendAccessService } from './access';

import { insightsSource, type InsightsData, type InsightsSource } from './source';

export type InsightsStatus = 'loading' | 'ready' | 'error';

/**
 * Reads check-ins and journal entries from the device each time the screen
 * comes into view, so a check-in made on Today shows up straight away.
 * After the first read, a refresh keeps the last data on screen.
 */
export function useInsightsData(source: InsightsSource = insightsSource) {
  const [status, setStatus] = useState<InsightsStatus>('loading');
  const [data, setData] = useState<InsightsData | null>(null);
  const loadId = useRef(0);

  const load = useCallback(
    (showLoading: boolean) => {
      const id = ++loadId.current;
      if (showLoading) setStatus('loading');
      source.load().then(
        (d) => {
          if (id !== loadId.current) return;
          setData(d);
          setStatus('ready');
        },
        () => id === loadId.current && setStatus('error'),
      );
    },
    [source],
  );

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, [load]),
  );

  const reload = useCallback(() => load(true), [load]);
  return { status, data, reload };
}

/** The plan's unlocked trend ranges, kept up to date when the plan changes. */
export function useTrendAccess(service: TrendAccessService = trendAccess) {
  const [ent, setEnt] = useState<TrendAccess>(FREE_TRENDS);
  useEffect(() => {
    let alive = true;
    let changed = false; // a change that arrives first wins over the initial read
    const off = service.subscribe((e) => {
      changed = true;
      if (alive) setEnt(e);
    });
    service.get().then((e) => alive && !changed && setEnt(e), () => {});
    return () => {
      alive = false;
      off();
    };
  }, [service]);
  return { access: ent, openUpgrade: service.openUpgrade };
}
