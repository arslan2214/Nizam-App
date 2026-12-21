import React from 'react';
import { Check } from 'lucide-react';
import { getList } from '../lib/constants';
import type { DayRecord, NizamConfig } from '../types';
import { SectionCard } from './SectionCard';

interface ScheduleSectionProps {
  listKey: string;
  title: string;
  sectionKey: string;
  cfg: NizamConfig;
  day: DayRecord;
  editMode: boolean;
  isHidden: boolean;
  onToggleHide: (key: string) => void;
  onToggleDone: (itemId: string) => void;
  emptyText?: string;
}

export const ScheduleSection: React.FC<ScheduleSectionProps> = ({
  listKey,
  title,
  sectionKey,
  cfg,
  day,
  editMode,
  isHidden,
  onToggleHide,
  onToggleDone,
  emptyText = 'Press Edit this section to add your own times.',
}) => {
  const sorted = [...getList(cfg, listKey)].sort((a, b) =>
    String(a[1] || '').localeCompare(String(b[1] || ''))
  );

  const completedCount = sorted.filter((x) => day.done[x[0]]).length;

  return (
    <SectionCard
      title={title}
      sectionKey={sectionKey}
      subtitle={sorted.length > 0 ? `${completedCount} of ${sorted.length} completed` : undefined}
      editMode={editMode}
      isHidden={isHidden}
      onToggleHide={onToggleHide}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-[#a3a695] py-1">{emptyText}</p>
      ) : (
        <div className="divide-y divide-[#3a3320]/45">
          {sorted.map((item) => {
            const id = item[0];
            const time = item[1] || '';
            const label = item[2] || '';
            const isDone = Boolean(day.done[id]);
            return (
              <div
                key={id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0.5 last:pb-0.5"
              >
                <div className="min-w-0 flex items-baseline gap-3">
                  {time && (
                    <span className="text-sm font-medium text-[#d9ad4e] tabular-nums shrink-0 w-12">
                      {time}
                    </span>
                  )}
                  <span
                    className={`text-[15px] leading-snug transition-colors ${
                      isDone ? 'text-[#a3a695] line-through' : 'text-[#f1ecdd]'
                    }`}
                  >
                    {label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleDone(id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap transition active:scale-[0.97] cursor-pointer ${
                    isDone
                      ? 'bg-[#d9ad4e] text-[#050807] border border-[#d9ad4e]'
                      : 'bg-transparent text-[#f1ecdd] border border-[#3a3320] hover:border-[#d9ad4e]/70 hover:bg-[#14221d]'
                  }`}
                >
                  {isDone && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{isDone ? 'Done' : 'Mark done'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
};
