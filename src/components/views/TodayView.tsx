import React from 'react';
import { Compass, MapPin } from 'lucide-react';
import { formatTimeFromHours, PRAYERS, toIsoDate } from '../../lib/constants';
import { getTodaySummary } from '../../lib/metrics';
import { bearingToCompass, computeQiblaBearing, formatHijriDate, getNextPrayerInfo } from '../../lib/prayer';
import { getDayRecord } from '../../lib/storage';
import type { PrayerName, PrayerStatus, UserDataStore } from '../../types';
import { ScheduleSection } from '../ScheduleSection';
import { SectionCard } from '../SectionCard';

interface TodayViewProps {
  store: UserDataStore;
  isoDay: string;
  now: Date;
  editMode: boolean;
  isHidden: (key: string) => boolean;
  onToggleHide: (key: string) => void;
  onToggleDone: (itemId: string) => void;
  onSetPrayer: (prayer: PrayerName, status: PrayerStatus) => void;
  onSelectDay: (isoDay: string) => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  store,
  isoDay,
  now,
  editMode,
  isHidden,
  onToggleHide,
  onToggleDone,
  onSetPrayer,
  onSelectDay,
}) => {
  const { cfg } = store;
  const day = getDayRecord(store, isoDay);
  const next = getNextPrayerInfo(isoDay, cfg, now);
  const summary = getTodaySummary(store, isoDay);
  const qiblaDeg = Math.round(computeQiblaBearing(Number(cfg.lat) || 33.6844, Number(cfg.lon) || 73.0479));
  const qiblaDir = bearingToCompass(qiblaDeg);
  const hijri = formatHijriDate(isoDay);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const z = new Date(`${isoDay}T12:00:00`);
    z.setDate(z.getDate() - i);
    const k = toIsoDate(z);
    const rec = getDayRecord(store, k);
    const prayedCount = PRAYERS.filter((p) =>
      ['Jamaat', 'On time', 'Qaza'].includes(rec.p[p] || '')
    ).length;
    return {
      iso: k,
      label: k.slice(5),
      prayed: prayedCount,
      pages: rec.q || 0,
      steps: rec.n.steps || 0,
      hrs: rec.n.hrs || 0,
    };
  });

  const cyclePrayer = (prayer: PrayerName) => {
    const cur = day.p[prayer] || '';
    const order: PrayerStatus[] = ['', 'Jamaat', 'On time', 'Qaza', 'Missed'];
    const nextIdx = (order.indexOf(cur) + 1) % order.length;
    onSetPrayer(prayer, order[nextIdx]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left primary column */}
      <div className="lg:col-span-7 space-y-4">
        <SectionCard
          title="Next prayer"
          sectionKey="Today:Next prayer"
          editMode={editMode}
          isHidden={isHidden('Today:Next prayer')}
          onToggleHide={onToggleHide}
          action={
            <div className="flex items-center gap-1.5 text-xs text-[#a3a695]">
              <Compass className="w-3.5 h-3.5 text-[#d9ad4e]" />
              <span className="tabular-nums">
                Qibla {qiblaDeg}° {qiblaDir}
              </span>
            </div>
          }
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-4xl sm:text-5xl font-bold text-[#f0cd7a] tracking-tight tabular-nums leading-none">
              {next.name} {next.timeText}
            </div>
            <span className="text-sm font-medium text-[#d9ad4e] tabular-nums">
              {next.countdownText}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#a3a695]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#d9ad4e]" />
              {cfg.city || 'Islamabad'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Sunrise {formatTimeFromHours(next.times.Sunrise)}</span>
            {hijri && (
              <>
                <span aria-hidden="true">·</span>
                <span>{hijri}</span>
              </>
            )}
          </div>

          {/* Interactive 5 daily prayer strip */}
          <div className="mt-4 pt-4 border-t border-[#3a3320]/60 grid grid-cols-5 gap-1.5">
            {PRAYERS.map((p) => {
              const status = day.p[p] || '';
              const isDone = status === 'Jamaat' || status === 'On time' || status === 'Qaza';
              const isNext = next.name === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => cyclePrayer(p)}
                  title={`${p}: ${status || 'Tap to log'}`}
                  className={`min-h-[58px] px-1 py-2 rounded-xl border text-center transition active:scale-[0.97] cursor-pointer flex flex-col items-center justify-center ${
                    isDone
                      ? 'bg-[#d9ad4e] text-[#050807] border-[#d9ad4e]'
                      : isNext
                        ? 'bg-[#14221d] text-[#f0cd7a] border-[#d9ad4e]/75'
                        : 'bg-[#050807]/70 text-[#f1ecdd] border-[#3a3320]/80 hover:border-[#d9ad4e]/60'
                  }`}
                >
                  <span className="text-xs font-bold leading-tight">{p}</span>
                  <span
                    className={`text-[11px] tabular-nums mt-0.5 leading-tight ${
                      isDone ? 'text-[#050807]/85 font-medium' : 'text-[#a3a695]'
                    }`}
                  >
                    {formatTimeFromHours(next.times[p])}
                  </span>
                  {status && (
                    <span
                      className={`text-[10px] leading-tight mt-0.5 truncate max-w-full ${
                        isDone ? 'text-[#050807] font-bold' : 'text-[#d96b6b]'
                      }`}
                    >
                      {status}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-[#a3a695]">
            Tap any prayer above to cycle: Jamaat, On time, Qaza, Missed.
          </p>
        </SectionCard>

        <ScheduleSection
          listKey="today"
          title="My routine"
          sectionKey="Today:My routine"
          cfg={cfg}
          day={day}
          editMode={editMode}
          isHidden={isHidden('Today:My routine')}
          onToggleHide={onToggleHide}
          onToggleDone={onToggleDone}
        />
      </div>

      {/* Right summary column */}
      <div className="lg:col-span-5 space-y-4">
        <SectionCard
          title="Today"
          sectionKey="Today:Today"
          editMode={editMode}
          isHidden={isHidden('Today:Today')}
          onToggleHide={onToggleHide}
        >
          <div className="divide-y divide-[#3a3320]/45 text-[15px]">
            <div className="flex items-center justify-between py-2.5 first:pt-0">
              <span className="text-[#a3a695]">Prayers</span>
              <span className="font-bold text-[#f1ecdd] tabular-nums">
                {summary.prayers} of 5
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#a3a695]">Quran pages</span>
              <span className="font-bold text-[#f1ecdd] tabular-nums">
                {summary.quranPages}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#a3a695]">
                {summary.deficit >= 0 ? 'Calorie deficit' : 'Calorie surplus'}
              </span>
              <span className="font-bold text-[#f0cd7a] tabular-nums">
                {Math.abs(summary.deficit)} kcal
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#a3a695]">Lectures</span>
              <span className="font-bold text-[#f1ecdd] tabular-nums">
                {summary.lecturesDone} of {summary.lecturesTotal}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5 last:pb-0">
              <span className="text-[#a3a695]">Spent this month</span>
              <span className="font-bold text-[#f1ecdd] tabular-nums">
                Rs {summary.spentMonth.toLocaleString()}
              </span>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Last 7 days"
          sectionKey="Today:Last 7 days"
          subtitle="Select a date to view or update its log"
          editMode={editMode}
          isHidden={isHidden('Today:Last 7 days')}
          onToggleHide={onToggleHide}
        >
          <div className="divide-y divide-[#3a3320]/45">
            {last7Days.map((row) => {
              const isSelected = row.iso === isoDay;
              return (
                <button
                  key={row.iso}
                  type="button"
                  onClick={() => onSelectDay(row.iso)}
                  className={`w-full flex items-center justify-between gap-2 py-2.5 px-2 -mx-2 rounded-lg text-left transition cursor-pointer ${
                    isSelected ? 'bg-[#14221d]' : 'hover:bg-[#14221d]/60'
                  }`}
                >
                  <span
                    className={`text-sm tabular-nums shrink-0 ${
                      isSelected ? 'font-bold text-[#f0cd7a]' : 'text-[#a3a695]'
                    }`}
                  >
                    {row.label}
                  </span>
                  <span className="text-sm text-[#f1ecdd] tabular-nums text-right truncate">
                    {row.prayed}/5 prayers, {row.pages} pages, {row.steps} steps, {row.hrs} h study
                  </span>
                </button>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};
