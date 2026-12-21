import { PRAYERS, getList } from './constants';
import { getDayRecord, listAllDays } from './storage';
import type { DayRecord, NizamConfig, UserDataStore } from '../types';

export function countPrayed(day: DayRecord): number {
  return PRAYERS.filter((p) => {
    const s = day.p[p];
    return s === 'Jamaat' || s === 'On time' || s === 'Qaza';
  }).length;
}

export function computeHealthMetrics(day: DayRecord, cfg: NizamConfig) {
  const weight = Number(cfg.w) || 70;
  const height = Number(cfg.h) || 172;
  const age = Number(cfg.age) || 30;
  const sexOffset = cfg.sex === 'f' ? -161 : 5;

  const bmr = Math.round(10 * weight + 6.25 * height - 5 * age + sexOffset);
  const stepsBurn = Math.round((day.n.steps || 0) * weight * 0.0005);
  const gymBurn = Math.round((4 * weight * (day.n.gym || 0)) / 60);
  const foodBurn = day.food.reduce((sum, item) => sum + (Number(item.kcal) || 0), 0);
  const eat = foodBurn + (day.n.tea || 0) * 90 + (day.n.gt || 0) * 2;
  const totalBurn = Math.round(bmr * 1.2) + stepsBurn + gymBurn;
  const deficit = totalBurn - eat;
  const suggestedIntake = Math.max(cfg.sex === 'f' ? 1200 : 1500, totalBurn - 500);

  return { bmr, stepsBurn, gymBurn, eat, totalBurn, deficit, suggestedIntake };
}

export function computeMonthlyMoney(store: UserDataStore, isoDay: string) {
  const monthPrefix = isoDay.slice(0, 7);
  const totals = { in: 0, out: 0, inv: 0, save: 0 };
  const byCategory: Record<string, number> = {};

  for (const [dayKey, day] of listAllDays(store)) {
    if (!dayKey.startsWith(monthPrefix)) continue;
    for (const entry of day.money) {
      const amount = Number(entry.amount) || 0;
      const cat = entry.category;
      if (cat === 'Salary' || cat === 'Other income') {
        totals.in += amount;
      } else if (cat === 'Investment') {
        totals.inv += amount;
      } else if (cat === 'Savings') {
        totals.save += amount;
      } else {
        totals.out += amount;
        byCategory[cat] = (byCategory[cat] || 0) + amount;
      }
    }
  }

  return {
    totals,
    byCategory,
    balance: totals.in - totals.out - totals.inv - totals.save,
    saveRate: totals.in > 0 ? Math.round(((totals.inv + totals.save) / totals.in) * 100) : 0,
  };
}

export function computeQuranStats(store: UserDataStore, isoDay: string) {
  const totalPages = listAllDays(store).reduce((sum, [, d]) => sum + (Number(d.q) || 0), 0);
  const startDate = new Date(`${store.cfg.start || isoDay}T12:00:00`);
  const curDate = new Date(`${isoDay}T12:00:00`);
  const elapsedDays = Math.round((curDate.getTime() - startDate.getTime()) / 864e5);
  const daysLeft = Math.max(1, 365 - elapsedDays);
  const remaining = Math.max(0, 604 - totalPages);
  const pagesPerDay = Math.ceil(remaining / daysLeft);
  return {
    totalPages,
    daysLeft,
    remaining,
    pagesPerDay,
    percent: Math.min(100, Math.round((totalPages / 604) * 100)),
  };
}

export function getSubjectList(cfg: NizamConfig): string[] {
  return getList(cfg, 'subs')
    .map((item) => item[1]?.trim() || '')
    .filter(Boolean);
}

export function getTodaySummary(store: UserDataStore, isoDay: string) {
  const day = getDayRecord(store, isoDay);
  const health = computeHealthMetrics(day, store.cfg);
  const money = computeMonthlyMoney(store, isoDay);
  const subjects = getSubjectList(store.cfg);
  const lecturesDone = subjects.filter((s) => day.lec[s]).length;

  return {
    prayers: countPrayed(day),
    quranPages: day.q,
    deficit: health.deficit,
    lecturesDone,
    lecturesTotal: subjects.length,
    spentMonth: money.totals.out,
  };
}
