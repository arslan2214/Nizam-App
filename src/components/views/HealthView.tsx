import React, { useState } from 'react';
import { Check, Minus, Plus, Trash2 } from 'lucide-react';
import { EXERCISE_POSES, getList, toIsoDate, WORKOUTS } from '../../lib/constants';
import { computeHealthMetrics } from '../../lib/metrics';
import { getDayRecord } from '../../lib/storage';
import type { NizamConfig, UserDataStore } from '../../types';
import { ExercisePose } from '../ExercisePose';
import { ScheduleSection } from '../ScheduleSection';
import { SectionCard } from '../SectionCard';

interface HealthViewProps {
  store: UserDataStore;
  isoDay: string;
  editMode: boolean;
  isHidden: (key: string) => boolean;
  onToggleHide: (key: string) => void;
  onToggleDone: (itemId: string) => void;
  onAddFood: (name: string, kcal: number) => void;
  onRemoveFood: (index: number) => void;
  onSetCounter: (key: string, value: number) => void;
  onUpdateConfig: (patch: Partial<NizamConfig>) => void;
}

export const HealthView: React.FC<HealthViewProps> = ({
  store,
  isoDay,
  editMode,
  isHidden,
  onToggleHide,
  onToggleDone,
  onAddFood,
  onRemoveFood,
  onSetCounter,
  onUpdateConfig,
}) => {
  const { cfg } = store;
  const day = getDayRecord(store, isoDay);
  const metrics = computeHealthMetrics(day, cfg);
  const foodsList = getList(cfg, 'foods');
  const countersList = getList(cfg, 'cnt');

  const [selectedFoodIdx, setSelectedFoodIdx] = useState(0);
  const [foodQty, setFoodQty] = useState('1');
  const [customName, setCustomName] = useState('');
  const [customKcal, setCustomKcal] = useState('');

  const getWorkoutPlan = (targetIso: string) => {
    const weekday = new Date(`${targetIso}T12:00:00`).getDay();
    const list = getList(cfg, `w_${weekday}`);
    if (list.length === 0) return null;
    return {
      title: WORKOUTS[weekday]?.title || 'My workout',
      items: list.map((x) => ({
        id: x[0],
        name: x[1] || '',
        sets: x[2] || '',
        mins: Number(x[3]) || 0,
        pose: x[4] in EXERCISE_POSES ? x[4] : 'squat',
        tip: x[5] || '',
      })),
    };
  };

  const tomorrow = new Date(`${isoDay}T12:00:00`);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const todayWorkout = getWorkoutPlan(isoDay);
  const nextWorkout = getWorkoutPlan(toIsoDate(tomorrow));

  const handleAddPresetFood = () => {
    const f = foodsList[selectedFoodIdx];
    const qty = Number(foodQty);
    if (!f || !(qty > 0)) return;
    onAddFood(`${f[0]} ×${qty}`, Math.round((Number(f[1]) || 0) * qty));
  };

  const handleAddCustomFood = () => {
    const name = customName.trim();
    const kcal = Number(customKcal);
    if (!name || !(kcal > 0)) return;
    onAddFood(name, Math.round(kcal));
    setCustomName('');
    setCustomKcal('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-7 space-y-4">
        <ScheduleSection
          listKey="health"
          title="My health schedule"
          sectionKey="Health:My health schedule"
          cfg={cfg}
          day={day}
          editMode={editMode}
          isHidden={isHidden('Health:My health schedule')}
          onToggleHide={onToggleHide}
          onToggleDone={onToggleDone}
        />

        <SectionCard
          title="Log food"
          sectionKey="Health:Log food"
          editMode={editMode}
          isHidden={isHidden('Health:Log food')}
          onToggleHide={onToggleHide}
        >
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Choose food"
              value={selectedFoodIdx}
              onChange={(e) => setSelectedFoodIdx(Number(e.target.value))}
              className="flex-1 min-w-[160px] min-h-[42px] px-3 py-1.5 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd]"
            >
              {foodsList.map((f, i) => (
                <option key={`${f[0]}-${i}`} value={i}>
                  {f[0]} ({Number(f[1]) || 0} kcal)
                </option>
              ))}
            </select>
            <input
              type="number"
              aria-label="Quantity"
              step="0.5"
              min="0.5"
              value={foodQty}
              onChange={(e) => setFoodQty(e.target.value)}
              className="w-20 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] tabular-nums"
            />
            <button
              type="button"
              onClick={handleAddPresetFood}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#d9ad4e] text-[#050807] text-sm font-bold hover:bg-[#f0cd7a] active:scale-[0.97] transition cursor-pointer"
            >
              Add
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Other food"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="flex-1 min-w-[140px] min-h-[42px] px-3 py-1.5 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] placeholder-[#a3a695]/60"
            />
            <input
              type="number"
              placeholder="kcal"
              min="1"
              value={customKcal}
              onChange={(e) => setCustomKcal(e.target.value)}
              className="w-24 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] placeholder-[#a3a695]/60 tabular-nums"
            />
            <button
              type="button"
              onClick={handleAddCustomFood}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#3a3320] text-sm text-[#f1ecdd] hover:bg-[#14221d] transition cursor-pointer"
            >
              Add
            </button>
          </div>

          {day.food.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#3a3320]/50 divide-y divide-[#3a3320]/40">
              {day.food.map((item, idx) => (
                <div key={`${item.name}-${idx}`} className="flex items-center justify-between gap-2 py-2">
                  <span className="text-sm text-[#f1ecdd]">{item.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-medium text-[#f0cd7a] tabular-nums">
                      {item.kcal} kcal
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveFood(idx)}
                      aria-label={`Remove ${item.name}`}
                      className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#a3a695] hover:text-[#d96b6b] hover:bg-[#14221d] transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title={`Workout: ${todayWorkout ? todayWorkout.title : 'rest day, take a walk'}`}
          sectionKey="Health:Workout"
          editMode={editMode}
          isHidden={isHidden('Health:Workout')}
          onToggleHide={onToggleHide}
        >
          {todayWorkout ? (
            <div className="divide-y divide-[#3a3320]/45">
              {todayWorkout.items.map((ex) => {
                const isDone = Boolean(day.done[ex.id]);
                return (
                  <div key={ex.id} className="flex items-center gap-3.5 py-3 first:pt-0.5 last:pb-0.5">
                    <ExercisePose pose={ex.pose} />
                    <div className="flex-1 min-w-0">
                      <div className={`text-[15px] font-bold ${isDone ? 'text-[#a3a695] line-through' : 'text-[#f1ecdd]'}`}>
                        {ex.name}
                      </div>
                      <div className="text-xs text-[#d9ad4e] tabular-nums">
                        {ex.sets} · {ex.mins} min
                      </div>
                      {ex.tip && <div className="text-xs text-[#a3a695] mt-0.5">{ex.tip}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleDone(ex.id)}
                      aria-label={`Mark ${ex.name} done`}
                      className={`min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center border transition active:scale-[0.95] cursor-pointer ${
                        isDone
                          ? 'bg-[#d9ad4e] text-[#050807] border-[#d9ad4e]'
                          : 'bg-[#050807] text-[#f1ecdd] border-[#3a3320] hover:border-[#d9ad4e]/70'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#a3a695]">
              Light stretching or a gentle walk today. Edit this section to add exercises for this weekday.
            </p>
          )}
        </SectionCard>

        <SectionCard
          title="Next day"
          sectionKey="Health:Next day"
          editMode={editMode}
          isHidden={isHidden('Health:Next day')}
          onToggleHide={onToggleHide}
        >
          <p className="text-sm text-[#f1ecdd]">
            {nextWorkout
              ? `${nextWorkout.title}: ${nextWorkout.items.map((i) => i.name).join(', ')}`
              : 'Rest day'}
          </p>
        </SectionCard>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <SectionCard
          title="Calories"
          sectionKey="Health:Calories"
          editMode={editMode}
          isHidden={isHidden('Health:Calories')}
          onToggleHide={onToggleHide}
        >
          {!(cfg.h && cfg.age) && (
            <p className="text-xs text-[#a3a695] mb-3">
              Add height and age below. Until then 172 cm and 30 years are assumed.
            </p>
          )}
          <div className="divide-y divide-[#3a3320]/45 text-sm">
            <div className="flex justify-between py-2 first:pt-0">
              <span className="text-[#a3a695]">At rest</span>
              <span className="tabular-nums text-[#f1ecdd]">{metrics.bmr}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#a3a695]">Steps burn</span>
              <span className="tabular-nums text-[#f1ecdd]">{metrics.stepsBurn}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#a3a695]">Gym burn</span>
              <span className="tabular-nums text-[#f1ecdd]">{metrics.gymBurn}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#a3a695]">Total burn (with daily activity)</span>
              <span className="tabular-nums text-[#f1ecdd]">{metrics.totalBurn}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#a3a695]">Eaten</span>
              <span className="tabular-nums text-[#f1ecdd]">{metrics.eat}</span>
            </div>
            <div className="flex items-baseline justify-between py-2.5">
              <span className="font-bold text-[#f1ecdd]">
                {metrics.deficit >= 0 ? 'Deficit' : 'Surplus'}
              </span>
              <span className="text-3xl font-bold text-[#f0cd7a] tabular-nums">
                {Math.abs(metrics.deficit)}
              </span>
            </div>
            <div className="flex justify-between py-2 last:pb-0">
              <span className="text-[#a3a695]">Suggested intake</span>
              <span className="tabular-nums text-[#f1ecdd]">{metrics.suggestedIntake} kcal</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Counters"
          sectionKey="Health:Counters"
          editMode={editMode}
          isHidden={isHidden('Health:Counters')}
          onToggleHide={onToggleHide}
        >
          <div className="divide-y divide-[#3a3320]/45">
            {countersList.map(([key, label]) => {
              const val = day.n[key] || 0;
              return (
                <div key={key} className="flex items-center justify-between gap-2 py-2 first:pt-0">
                  <span className="text-sm text-[#f1ecdd]">{label}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSetCounter(key, Math.max(0, val - 1))}
                      aria-label={`Decrease ${label}`}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] hover:bg-[#14221d] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-bold text-[#f0cd7a] tabular-nums">
                      {val}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSetCounter(key, val + 1)}
                      aria-label={`Increase ${label}`}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] hover:bg-[#14221d] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between gap-2 py-2.5">
              <label htmlFor="steps-input" className="text-sm text-[#f1ecdd]">
                Steps
              </label>
              <input
                id="steps-input"
                type="number"
                min={0}
                value={day.n.steps || ''}
                placeholder="0"
                onChange={(e) => onSetCounter('steps', Math.max(0, Number(e.target.value) || 0))}
                className="w-28 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] text-right tabular-nums"
              />
            </div>
            <div className="flex items-center justify-between gap-2 py-2.5 last:pb-0">
              <label htmlFor="gym-input" className="text-sm text-[#f1ecdd]">
                Gym minutes
              </label>
              <input
                id="gym-input"
                type="number"
                min={0}
                value={day.n.gym || ''}
                placeholder="0"
                onChange={(e) => onSetCounter('gym', Math.max(0, Number(e.target.value) || 0))}
                className="w-28 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] text-right tabular-nums"
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="My body"
          sectionKey="Health:My body"
          editMode={editMode}
          isHidden={isHidden('Health:My body')}
          onToggleHide={onToggleHide}
        >
          <div className="space-y-2.5 text-sm">
            {[
              { k: 'w', label: 'Weight (kg)' },
              { k: 'h', label: 'Height (cm)' },
              { k: 'age', label: 'Age' },
              { k: 'goal', label: 'Goal weight (kg)' },
            ].map((field) => (
              <div key={field.k} className="flex items-center justify-between gap-3">
                <label htmlFor={`body-${field.k}`} className="text-[#a3a695]">
                  {field.label}
                </label>
                <input
                  id={`body-${field.k}`}
                  type="number"
                  value={(cfg[field.k as keyof NizamConfig] as string) || ''}
                  onChange={(e) => onUpdateConfig({ [field.k]: e.target.value })}
                  className="w-28 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] text-right tabular-nums"
                />
              </div>
            ))}
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="body-sex" className="text-[#a3a695]">
                Sex
              </label>
              <select
                id="body-sex"
                value={cfg.sex}
                onChange={(e) => onUpdateConfig({ sex: e.target.value as 'm' | 'f' })}
                className="w-28 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd]"
              >
                <option value="m">Male</option>
                <option value="f">Female</option>
              </select>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#a3a695] leading-relaxed">
            Calories are estimates. See a doctor before hard exercise, especially if you smoke. Stop for chest pain or breathlessness.
          </p>
        </SectionCard>
      </div>
    </div>
  );
};
