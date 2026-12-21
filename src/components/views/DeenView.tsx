import React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { formatTimeFromHours, getList, PRAYERS, TASBIH_PRESETS } from '../../lib/constants';
import { computeQuranStats, countPrayed } from '../../lib/metrics';
import { computePrayerTimes } from '../../lib/prayer';
import { getDayRecord } from '../../lib/storage';
import type { NizamConfig, PrayerName, PrayerStatus, UserDataStore } from '../../types';
import { ScheduleSection } from '../ScheduleSection';
import { SectionCard } from '../SectionCard';

interface DeenViewProps {
  store: UserDataStore;
  isoDay: string;
  editMode: boolean;
  isHidden: (key: string) => boolean;
  onToggleHide: (key: string) => void;
  onToggleDone: (itemId: string) => void;
  onSetPrayer: (prayer: PrayerName, status: PrayerStatus) => void;
  onSetQuranPages: (pages: number) => void;
  onUpdateTasbih: (count: number) => void;
  onUpdateConfig: (patch: Partial<NizamConfig>) => void;
}

export const DeenView: React.FC<DeenViewProps> = ({
  store,
  isoDay,
  editMode,
  isHidden,
  onToggleHide,
  onToggleDone,
  onSetPrayer,
  onSetQuranPages,
  onUpdateTasbih,
  onUpdateConfig,
}) => {
  const { cfg } = store;
  const day = getDayRecord(store, isoDay);
  const times = computePrayerTimes(isoDay, cfg);
  const quran = computeQuranStats(store, isoDay);
  const prayedCount = countPrayed(day);
  const extras = getList(cfg, 'extra');

  const tasbihCount = day.tasbih || 0;
  const tasbihPhrase = cfg.tasbihPhrase || 'SubhanAllah';
  const tasbihTarget = cfg.tasbihTarget || 33;
  const activePreset = TASBIH_PRESETS.find((t) => t.label === tasbihPhrase) || TASBIH_PRESETS[0];

  const handleTapTasbih = () => {
    const nextCount = tasbihCount + 1;
    onUpdateTasbih(nextCount);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      if (nextCount % tasbihTarget === 0) {
        navigator.vibrate([40, 40, 60]);
      } else {
        navigator.vibrate(12);
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-7 space-y-4">
        <SectionCard
          title="Salah"
          sectionKey="Deen:Salah"
          subtitle={`${prayedCount} of 5 prayed`}
          editMode={editMode}
          isHidden={isHidden('Deen:Salah')}
          onToggleHide={onToggleHide}
        >
          <div className="divide-y divide-[#3a3320]/45">
            {PRAYERS.map((p) => {
              const jamaatTime = p === 'Fajr' ? cfg.j_Fajr || cfg.jam : cfg[`j_${p}` as keyof NizamConfig];
              return (
                <div key={p} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <div>
                    <span className="text-[15px] font-bold text-[#f1ecdd]">{p}</span>
                    <span className="ml-2 text-sm text-[#a3a695] tabular-nums">
                      {formatTimeFromHours(times[p])}
                      {typeof jamaatTime === 'string' && jamaatTime
                        ? ` · jamaat ${jamaatTime}`
                        : ''}
                    </span>
                  </div>
                  <select
                    aria-label={`${p} status`}
                    value={day.p[p] || ''}
                    onChange={(e) => onSetPrayer(p, e.target.value as PrayerStatus)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd]"
                  >
                    <option value="">Not logged</option>
                    <option value="Jamaat">Jamaat</option>
                    <option value="On time">On time</option>
                    <option value="Qaza">Qaza</option>
                    <option value="Missed">Missed</option>
                  </select>
                </div>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-[#3a3320]/50 text-sm font-bold text-[#f0cd7a] tabular-nums">
            {prayedCount} of 5 prayed
          </div>
        </SectionCard>

        <SectionCard
          title="Quran in one year"
          sectionKey="Deen:Quran in one year"
          editMode={editMode}
          isHidden={isHidden('Deen:Quran in one year')}
          onToggleHide={onToggleHide}
        >
          <div className="nizam-progress">
            <div
              className="nizam-progress-fill"
              style={{ transform: `scaleX(${quran.totalPages / 604})` }}
            />
          </div>
          <p className="mt-2.5 text-sm text-[#f1ecdd] tabular-nums">
            <strong>{quran.totalPages}</strong> of 604 pages ({quran.percent}%). Read{' '}
            <strong className="text-[#f0cd7a]">{quran.pagesPerDay}</strong> a day to finish in{' '}
            {quran.daysLeft} days.
          </p>
          <div className="mt-4 flex items-center justify-between gap-3">
            <label htmlFor="quran-pages" className="text-sm text-[#a3a695]">
              Pages read this day
            </label>
            <input
              id="quran-pages"
              type="number"
              min={0}
              max={604}
              value={day.q || ''}
              placeholder="0"
              onChange={(e) => onSetQuranPages(Math.max(0, Number(e.target.value) || 0))}
              className="w-28 min-h-[42px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] text-right tabular-nums"
            />
          </div>
        </SectionCard>

        <ScheduleSection
          listKey="deen"
          title="My Deen schedule"
          sectionKey="Deen:My Deen schedule"
          cfg={cfg}
          day={day}
          editMode={editMode}
          isHidden={isHidden('Deen:My Deen schedule')}
          onToggleHide={onToggleHide}
          onToggleDone={onToggleDone}
        />
      </div>

      <div className="lg:col-span-5 space-y-4">
        <SectionCard
          title="Digital Tasbih"
          sectionKey="Deen:Digital Tasbih"
          subtitle="Tap to count dhikr offline"
          editMode={editMode}
          isHidden={isHidden('Deen:Digital Tasbih')}
          onToggleHide={onToggleHide}
          action={
            <button
              type="button"
              onClick={() => onUpdateTasbih(0)}
              aria-label="Reset tasbih counter"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-[#3a3320] text-[#a3a695] hover:text-[#f1ecdd] hover:bg-[#14221d] transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          }
        >
          <div className="flex flex-wrap gap-1.5 mb-4">
            {TASBIH_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onUpdateConfig({ tasbihPhrase: preset.label, tasbihTarget: preset.target })
                }
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer border ${
                  tasbihPhrase === preset.label
                    ? 'bg-[#d9ad4e] text-[#050807] border-[#d9ad4e] font-bold'
                    : 'bg-[#050807] text-[#a3a695] border-[#3a3320]/80 hover:text-[#f1ecdd]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleTapTasbih}
            className="w-full py-6 px-4 rounded-2xl bg-[#050807] border border-[#3a3320] hover:border-[#d9ad4e]/75 active:scale-[0.985] transition flex flex-col items-center justify-center cursor-pointer"
          >
            <span className="font-display text-2xl sm:text-3xl text-[#f0cd7a]" dir="rtl">
              {activePreset.ar}
            </span>
            <span className="mt-2 text-5xl font-bold text-[#f1ecdd] tabular-nums">
              {tasbihCount}
            </span>
            <span className="mt-1 text-xs text-[#a3a695] tabular-nums">
              Target {tasbihTarget} · Tap anywhere in this box
            </span>
          </button>
        </SectionCard>

        <SectionCard
          title="Daily extras"
          sectionKey="Deen:Daily extras"
          editMode={editMode}
          isHidden={isHidden('Deen:Daily extras')}
          onToggleHide={onToggleHide}
        >
          <div className="divide-y divide-[#3a3320]/45">
            {extras.map((item) => {
              const id = item[0];
              const label = item[1] || '';
              const isDone = Boolean(day.done[id]);
              return (
                <div key={id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span
                    className={`text-[15px] ${
                      isDone ? 'text-[#a3a695] line-through' : 'text-[#f1ecdd]'
                    }`}
                  >
                    {label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleDone(id)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition active:scale-[0.97] cursor-pointer ${
                      isDone
                        ? 'bg-[#d9ad4e] text-[#050807] border border-[#d9ad4e]'
                        : 'text-[#f1ecdd] border border-[#3a3320] hover:bg-[#14221d]'
                    }`}
                  >
                    {isDone && <Check className="w-3.5 h-3.5" />}
                    <span>{isDone ? 'Done' : 'Mark done'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};
