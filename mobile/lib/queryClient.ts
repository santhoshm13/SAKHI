/**
 * The app's single React Query client, plus an on-device snapshot of the dashboard
 * queries so Today opens instantly with the last-known data and refreshes in the
 * background (stale-while-revalidate), instead of a skeleton on every launch.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, type QueryKey } from "@tanstack/react-query";

import { apiFetch } from "./api";
import { queryKeys } from "./queryKeys";
import type { MeResponse } from "@/types/api";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

const SNAPSHOT_KEY = "sakhi_query_snapshot_v1";
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const PERSISTED: QueryKey[] = [queryKeys.dashboard, queryKeys.pregnancyData];
const isPersisted = (key: QueryKey) => PERSISTED.some((k) => JSON.stringify(k) === JSON.stringify(key));

type Snapshot = { key: QueryKey; data: unknown; at: number }[];

/** Load the saved dashboards into the cache. Marked as old so they refetch on mount. */
export async function hydrateQueryCache(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(SNAPSHOT_KEY);
    const snap: Snapshot = raw ? JSON.parse(raw) : [];
    for (const e of snap) {
      if (Date.now() - e.at < MAX_AGE && isPersisted(e.key)) queryClient.setQueryData(e.key, e.data, { updatedAt: 0 });
    }
  } catch {
    // A broken snapshot just means a normal network load
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function saveSoon() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const snap: Snapshot = PERSISTED.flatMap((key) => {
      const state = queryClient.getQueryState(key);
      return state?.data !== undefined && state.dataUpdatedAt > 0 ? [{ key, data: state.data, at: state.dataUpdatedAt }] : [];
    });
    void AsyncStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snap)).catch(() => {});
  }, 800);
}

/** Save the dashboards whenever they change (fetch or optimistic edit). Call once at startup. */
export function persistQueryCache(): () => void {
  return queryClient.getQueryCache().subscribe((event) => {
    if (event.type === "updated" && event.query.state.status === "success" && isPersisted(event.query.queryKey)) saveSoon();
  });
}

/** Health data: forget both the in-memory cache and the saved snapshot. */
export async function clearQueryCache(): Promise<void> {
  if (saveTimer) clearTimeout(saveTimer);
  queryClient.clear();
  await AsyncStorage.removeItem(SNAPSHOT_KEY).catch(() => {});
}

/** Start the dashboard request(s) during sign-in so Today has data when it appears. */
export function prefetchDashboard(me: Pick<MeResponse, "hasHerProfile" | "hasMomProfile">) {
  if (me.hasHerProfile) void queryClient.prefetchQuery({ queryKey: queryKeys.dashboard, queryFn: () => apiFetch("/api/dashboard-data") });
  if (me.hasMomProfile) void queryClient.prefetchQuery({ queryKey: queryKeys.pregnancyData, queryFn: () => apiFetch("/api/pregnancy-data") });
}
