import { createDefaultConfig, toIsoDate } from './constants';
import type { BackupPayload, DayRecord, LocalAccount, UserDataStore } from '../types';

const ACCOUNTS_KEY = 'nizam_accounts_v2';
const SESSION_KEY = 'nizam_session_v2';
const DATA_PREFIX = 'nizam_data_v2_';
const LEGACY_KEY = 'nizam';

export function emptyDay(): DayRecord {
  return {
    p: {},
    q: 0,
    food: [],
    money: [],
    lec: {},
    n: {},
    done: {},
    tasbih: 0,
  };
}

export function createEmptyStore(): UserDataStore {
  return {
    cfg: createDefaultConfig(toIsoDate(new Date())),
    months: {},
    updatedAt: Date.now(),
  };
}

export function getDayRecord(store: UserDataStore, isoDay: string): DayRecord {
  const monthKey = isoDay.slice(0, 7);
  const existing = store.months[monthKey]?.[isoDay];
  if (!existing) return emptyDay();
  return {
    p: existing.p || {},
    q: Number(existing.q) || 0,
    food: Array.isArray(existing.food) ? existing.food : [],
    money: Array.isArray(existing.money) ? existing.money : [],
    lec: existing.lec || {},
    n: existing.n || {},
    done: existing.done || {},
    tasbih: Number(existing.tasbih) || 0,
  };
}

export function updateDayRecord(
  store: UserDataStore,
  isoDay: string,
  updater: (day: DayRecord) => DayRecord
): UserDataStore {
  const monthKey = isoDay.slice(0, 7);
  const current = getDayRecord(store, isoDay);
  const updated = updater(current);
  return {
    ...store,
    updatedAt: Date.now(),
    months: {
      ...store.months,
      [monthKey]: {
        ...(store.months[monthKey] || {}),
        [isoDay]: updated,
      },
    },
  };
}

export function listAllDays(store: UserDataStore): Array<[string, DayRecord]> {
  const entries: Array<[string, DayRecord]> = [];
  for (const monthDays of Object.values(store.months)) {
    if (!monthDays || typeof monthDays !== 'object') continue;
    for (const [k, v] of Object.entries(monthDays)) {
      if (v) entries.push([k, v]);
    }
  }
  return entries;
}

export async function hashPin(pin: string): Promise<string> {
  const trimmed = pin.trim();
  if (!trimmed) return '';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`nizam-pin-salt:${trimmed}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Simple fallback hash for non-secure contexts
  let h = 5381;
  for (let i = 0; i < trimmed.length; i++) {
    h = (h * 33) ^ trimmed.charCodeAt(i);
  }
  return (h >>> 0).toString(16);
}

export function loadAccounts(): LocalAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: LocalAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

export function getActiveSessionId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setActiveSessionId(accountId: string | null, remember: boolean): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (accountId) {
      if (remember) {
        localStorage.setItem(SESSION_KEY, accountId);
      } else {
        sessionStorage.setItem(SESSION_KEY, accountId);
      }
    }
  } catch {
    // ignore
  }
}

function migrateLegacyNizamStore(): UserDataStore | null {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const store = createEmptyStore();
    if (parsed.cfg && typeof parsed.cfg === 'object') {
      store.cfg = { ...store.cfg, ...parsed.cfg };
    }
    for (const [k, v] of Object.entries(parsed)) {
      if (k === 'cfg' || !v || typeof v !== 'object') continue;
      store.months[k] = {};
      for (const [dayKey, dayVal] of Object.entries(v as Record<string, unknown>)) {
        const d = dayVal as Record<string, unknown>;
        const food = Array.isArray(d.food)
          ? d.food.map((f: unknown) =>
              Array.isArray(f) ? { name: String(f[0]), kcal: Number(f[1]) || 0 } : (f as { name: string; kcal: number })
            )
          : [];
        const money = Array.isArray(d.money)
          ? d.money.map((m: unknown) =>
              Array.isArray(m)
                ? { category: String(m[0]), amount: Number(m[1]) || 0 }
                : (m as { category: string; amount: number; note?: string })
            )
          : [];
        store.months[k][dayKey] = {
          p: (d.p as DayRecord['p']) || {},
          q: Number(d.q) || 0,
          food,
          money,
          lec: (d.lec as Record<string, boolean>) || {},
          n: (d.n as Record<string, number>) || {},
          done: (d.done as Record<string, boolean>) || {},
          tasbih: Number(d.tasbih) || 0,
        };
      }
    }
    return store;
  } catch {
    return null;
  }
}

export function loadUserData(accountId: string): UserDataStore {
  try {
    const raw = localStorage.getItem(`${DATA_PREFIX}${accountId}`);
    if (!raw) {
      const migrated = migrateLegacyNizamStore();
      if (migrated) {
        saveUserData(accountId, migrated);
        return migrated;
      }
      return createEmptyStore();
    }
    const parsed = JSON.parse(raw) as UserDataStore;
    const baseCfg = createDefaultConfig(toIsoDate(new Date()));
    return {
      cfg: { ...baseCfg, ...(parsed.cfg || {}) },
      months: parsed.months && typeof parsed.months === 'object' ? parsed.months : {},
      updatedAt: Number(parsed.updatedAt) || Date.now(),
    };
  } catch {
    return createEmptyStore();
  }
}

export function saveUserData(accountId: string, data: UserDataStore): void {
  try {
    localStorage.setItem(`${DATA_PREFIX}${accountId}`, JSON.stringify(data));
  } catch {
    // ignore quota issues
  }
}

export function buildBackupPayload(account: LocalAccount, data: UserDataStore): BackupPayload {
  return {
    app: 'nizam',
    version: 2,
    exportedAt: new Date().toISOString(),
    account: {
      id: account.id,
      name: account.name,
      identifier: account.identifier,
      createdAt: account.createdAt,
    },
    data,
  };
}

export function mergeStores(local: UserDataStore, incoming: UserDataStore): UserDataStore {
  const mergedMonths: Record<string, Record<string, DayRecord>> = { ...local.months };

  for (const [monthKey, days] of Object.entries(incoming.months || {})) {
    if (!mergedMonths[monthKey]) {
      mergedMonths[monthKey] = { ...days };
      continue;
    }
    const targetMonth = { ...mergedMonths[monthKey] };
    for (const [dayKey, incDay] of Object.entries(days || {})) {
      const curDay = targetMonth[dayKey];
      if (!curDay) {
        targetMonth[dayKey] = incDay;
        continue;
      }
      // Smart merge: prefer richer / higher counts and union completed checklists
      const mergedFood = [...(curDay.food || [])];
      for (const f of incDay.food || []) {
        if (!mergedFood.some((x) => x.name === f.name && x.kcal === f.kcal)) {
          mergedFood.push(f);
        }
      }
      const mergedMoney = [...(curDay.money || [])];
      for (const m of incDay.money || []) {
        if (!mergedMoney.some((x) => x.category === m.category && x.amount === m.amount && (x.note || '') === (m.note || ''))) {
          mergedMoney.push(m);
        }
      }
      const mergedDone = { ...(curDay.done || {}) };
      for (const [dk, dv] of Object.entries(incDay.done || {})) {
        if (dv) mergedDone[dk] = true;
      }
      const mergedLec = { ...(curDay.lec || {}) };
      for (const [lk, lv] of Object.entries(incDay.lec || {})) {
        if (lv) mergedLec[lk] = true;
      }
      const mergedNums: Record<string, number> = { ...(curDay.n || {}) };
      for (const [nk, nv] of Object.entries(incDay.n || {})) {
        mergedNums[nk] = Math.max(Number(mergedNums[nk]) || 0, Number(nv) || 0);
      }
      const mergedPrayers = { ...(curDay.p || {}) };
      for (const [pk, pv] of Object.entries(incDay.p || {})) {
        if (pv && !mergedPrayers[pk as keyof DayRecord['p']]) {
          mergedPrayers[pk as keyof DayRecord['p']] = pv;
        }
      }

      targetMonth[dayKey] = {
        p: mergedPrayers,
        q: Math.max(Number(curDay.q) || 0, Number(incDay.q) || 0),
        food: mergedFood,
        money: mergedMoney,
        lec: mergedLec,
        n: mergedNums,
        done: mergedDone,
        tasbih: Math.max(Number(curDay.tasbih) || 0, Number(incDay.tasbih) || 0),
      };
    }
    mergedMonths[monthKey] = targetMonth;
  }

  const useIncomingCfg = (incoming.updatedAt || 0) > (local.updatedAt || 0);
  return {
    cfg: useIncomingCfg ? { ...local.cfg, ...incoming.cfg } : { ...incoming.cfg, ...local.cfg },
    months: mergedMonths,
    updatedAt: Math.max(local.updatedAt || 0, incoming.updatedAt || 0, Date.now()),
  };
}

export function parseBackupFileText(text: string): BackupPayload {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup file format.');
  }
  if (parsed.app === 'nizam' && parsed.data && parsed.account) {
    return parsed as BackupPayload;
  }
  // Support importing raw legacy nizam JSON from original HTML app
  if (parsed.cfg && typeof parsed.cfg === 'object') {
    const store = createEmptyStore();
    store.cfg = { ...store.cfg, ...parsed.cfg };
    for (const [k, v] of Object.entries(parsed)) {
      if (k === 'cfg' || !v || typeof v !== 'object') continue;
      store.months[k] = v as Record<string, DayRecord>;
    }
    return {
      app: 'nizam',
      version: 2,
      exportedAt: new Date().toISOString(),
      account: {
        id: `restored-${Date.now()}`,
        name: 'Restored Profile',
        identifier: 'local',
        createdAt: Date.now(),
      },
      data: store,
    };
  }
  throw new Error('This file is not a valid Nizam backup.');
}

export function getEstimatedStorageKB(): string {
  try {
    let totalBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const v = localStorage.getItem(k) || '';
      totalBytes += (k.length + v.length) * 2;
    }
    return `${(totalBytes / 1024).toFixed(1)} KB`;
  } catch {
    return '0 KB';
  }
}

export function triggerJsonDownload(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
