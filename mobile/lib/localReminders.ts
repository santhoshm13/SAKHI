/**
 * Phone notifications scheduled on the device (no server needed), e.g. a daily
 * reminder for each tablet dose. Each group is replaced as a whole whenever the
 * plan changes, so reminders never pile up.
 *
 * - Calls for the same group run one after another (a cancel/schedule overlap
 *   used to leave orphaned reminders that fired forever).
 * - Each group's plan is remembered, so turning discreet mode on or off rewrites
 *   reminders that are already scheduled, not just future ones.
 * - Permission is only asked when `ask` is true (a tap she made); background
 *   planners such as the daily nudge never trigger the system prompt.
 */
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { discreetNotice, loadDiscreet, onDiscreetChange } from "./discreet";
import { getJSON, setJSON } from "./storage";

const idsKey = (group: string) => `sakhi_local_reminders_${group}`;
const PLANS_KEY = "sakhi_local_reminder_plans";

export interface DailyReminder {
  hour: number;
  minute: number;
  title: string;
  body: string;
}
export interface DateReminder {
  at: number;
  title: string;
  body: string;
  data?: Record<string, string>;
}
type Plan = { type: "daily"; items: DailyReminder[] } | { type: "date"; items: DateReminder[] };
type Opts = { ask?: boolean };

async function allowed(ask = true): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.granted) return true;
    if (!ask || !p.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

const chains = new Map<string, Promise<void>>();
function serial(group: string, job: () => Promise<void>): Promise<void> {
  const next = (chains.get(group) ?? Promise.resolve()).then(job, job);
  chains.set(group, next.catch(() => {}));
  return next;
}

async function apply(group: string, plan: Plan, ask: boolean): Promise<void> {
  const old = await getJSON<string[]>(idsKey(group), []);
  await Promise.all(old.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));
  const items =
    plan.type === "date" ? plan.items.filter((i) => i.at > Date.now() + 5_000).slice(0, 40) : plan.items;
  if (!items.length || !(await allowed(ask))) {
    await setJSON(idsKey(group), []);
    return;
  }
  await loadDiscreet(); // the flag loads async at startup; never schedule before it is known
  const ids: string[] = [];
  for (const it of items) {
    try {
      const content = { ...discreetNotice(it.title, it.body), sound: "default" as const };
      ids.push(
        plan.type === "daily"
          ? await Notifications.scheduleNotificationAsync({
              content,
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: (it as DailyReminder).hour, minute: (it as DailyReminder).minute },
            })
          : await Notifications.scheduleNotificationAsync({
              content: { ...content, data: (it as DateReminder).data },
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date((it as DateReminder).at) },
            }),
      );
    } catch {
      // skip one that couldn't be scheduled
    }
  }
  await setJSON(idsKey(group), ids);
}

function schedule(group: string, plan: Plan, ask: boolean): Promise<void> {
  if (Platform.OS === "web") return Promise.resolve();
  return serial(group, async () => {
    const plans = await getJSON<Record<string, Plan>>(PLANS_KEY, {});
    plans[group] = plan;
    await setJSON(PLANS_KEY, plans);
    await apply(group, plan, ask);
  });
}

/** Replace every reminder in `group` with `items` (repeating daily). */
export function setDailyReminders(group: string, items: DailyReminder[], opts: Opts = {}): Promise<void> {
  return schedule(group, { type: "daily", items }, opts.ask ?? true);
}

/** Replace every reminder in `group` with one-off notifications at the given times (past ones are skipped). */
export function setDateReminders(group: string, items: DateReminder[], opts: Opts = {}): Promise<void> {
  return schedule(group, { type: "date", items }, opts.ask ?? true);
}

/** Ask for notification permission now (e.g. when she turns reminders on). */
export const requestNotificationPermission = () => allowed(true);

/** Cancel every Sakhi reminder on this phone (sign-out). */
export async function clearAllLocalReminders(): Promise<void> {
  if (Platform.OS === "web") return;
  const plans = await getJSON<Record<string, Plan>>(PLANS_KEY, {});
  await Promise.all(Object.keys(plans).map((g) => setJSON(idsKey(g), [])));
  await setJSON(PLANS_KEY, {});
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
}

// Discreet mode changed: rewrite what is already scheduled with the right wording
onDiscreetChange(() => {
  if (Platform.OS === "web") return;
  void (async () => {
    const plans = await getJSON<Record<string, Plan>>(PLANS_KEY, {});
    await Promise.all(Object.entries(plans).map(([g, plan]) => serial(g, () => apply(g, plan, false))));
  })();
});
