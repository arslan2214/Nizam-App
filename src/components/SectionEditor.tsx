import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { EXERCISE_POSES, getList } from '../lib/constants';
import type { NizamConfig } from '../types';
import { SectionCard } from './SectionCard';

const FIELD_DEFS: Record<string, Array<'time' | 'text' | 'number' | 'pose'>> = {
  today: ['time', 'text'],
  deen: ['time', 'text'],
  health: ['time', 'text'],
  money: ['time', 'text'],
  study: ['time', 'text'],
  extra: ['text'],
  foods: ['number'],
  cnt: ['text'],
  cats: ['text'],
  subs: ['text'],
  w: ['text', 'text', 'number', 'pose', 'text'],
};

const FIELD_PLACEHOLDERS: Record<string, string[]> = {
  today: ['Time', 'Routine item'],
  deen: ['Time', 'Deen item'],
  health: ['Time', 'Health item'],
  money: ['Time', 'Money check'],
  study: ['Time', 'Study task'],
  extra: ['Habit or adhkar'],
  foods: ['kcal'],
  cnt: ['Counter label'],
  cats: ['Category name'],
  subs: ['Subject name'],
  w: ['Exercise', 'Sets / reps', 'Min', 'Pose', 'Coaching cue'],
};

interface SectionEditorProps {
  listKey: string;
  title: string;
  cfg: NizamConfig;
  onUpdateList: (listKey: string, nextItems: string[][]) => void;
}

export const SectionEditor: React.FC<SectionEditorProps> = ({
  listKey,
  title,
  cfg,
  onUpdateList,
}) => {
  const [newFoodName, setNewFoodName] = useState('');
  const items = getList(cfg, listKey);
  const fields = FIELD_DEFS[listKey] ?? FIELD_DEFS.w;
  const placeholders = FIELD_PLACEHOLDERS[listKey] ?? FIELD_PLACEHOLDERS.w;
  const isFoods = listKey === 'foods';

  const handleFieldChange = (rowIdx: number, colIdx: number, value: string) => {
    const next = items.map((row, idx) => {
      if (idx !== rowIdx) return row;
      const copy = [...row];
      copy[colIdx] = value;
      return copy;
    });
    onUpdateList(listKey, next);
  };

  const handleRemove = (rowIdx: number) => {
    onUpdateList(
      listKey,
      items.filter((_, idx) => idx !== rowIdx)
    );
  };

  const handleAdd = () => {
    if (isFoods) {
      const trimmed = newFoodName.trim();
      if (!trimmed) return;
      onUpdateList(listKey, [...items, [trimmed, '100']]);
      setNewFoodName('');
      return;
    }
    const id = `u${Date.now()}`;
    const defaults = fields.map((f) => (f === 'pose' ? 'squat' : ''));
    onUpdateList(listKey, [...items, [id, ...defaults]]);
  };

  return (
    <SectionCard title={`Edit: ${title}`} subtitle="Changes save automatically on this device.">
      <div className="space-y-2.5">
        {items.map((item, rowIdx) => (
          <div
            key={`${listKey}-${item[0]}-${rowIdx}`}
            className="flex flex-wrap items-center gap-2 py-2 border-b border-[#3a3320]/50 last:border-b-0"
          >
            {isFoods && (
              <span className="text-sm font-medium text-[#f1ecdd] min-w-[130px] flex-1">
                {item[0]}
              </span>
            )}
            {fields.map((type, fieldIdx) => {
              const colIdx = fieldIdx + 1;
              const value = item[colIdx] ?? '';
              const ph = placeholders[fieldIdx] ?? '';

              if (type === 'pose') {
                return (
                  <select
                    key={fieldIdx}
                    value={value || 'squat'}
                    onChange={(e) => handleFieldChange(rowIdx, colIdx, e.target.value)}
                    className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd]"
                  >
                    {Object.keys(EXERCISE_POSES).map((pose) => (
                      <option key={pose} value={pose}>
                        {pose}
                      </option>
                    ))}
                  </select>
                );
              }

              return (
                <input
                  key={fieldIdx}
                  type={type}
                  value={value}
                  placeholder={ph}
                  onChange={(e) => handleFieldChange(rowIdx, colIdx, e.target.value)}
                  className={`min-h-[40px] px-2.5 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] placeholder-[#a3a695]/60 ${
                    type === 'time'
                      ? 'w-[116px] tabular-nums'
                      : type === 'number'
                        ? 'w-[86px] tabular-nums'
                        : 'flex-1 min-w-[135px]'
                  }`}
                />
              );
            })}
            <button
              type="button"
              onClick={() => handleRemove(rowIdx)}
              aria-label="Remove item"
              className="min-h-[40px] px-2.5 rounded-lg border border-[#3a3320] text-[#a3a695] hover:text-[#d96b6b] hover:border-[#d96b6b]/50 transition cursor-pointer inline-flex items-center gap-1 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Remove</span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {isFoods && (
          <input
            type="text"
            value={newFoodName}
            onChange={(e) => setNewFoodName(e.target.value)}
            placeholder="New food name"
            className="min-h-[42px] flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] placeholder-[#a3a695]/60"
          />
        )}
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#d9ad4e] text-[#050807] text-sm font-bold hover:bg-[#f0cd7a] active:scale-[0.98] transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>
    </SectionCard>
  );
};
