import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getList } from '../../lib/constants';
import { computeMonthlyMoney } from '../../lib/metrics';
import { getDayRecord } from '../../lib/storage';
import type { UserDataStore } from '../../types';
import { ScheduleSection } from '../ScheduleSection';
import { SectionCard } from '../SectionCard';

interface MoneyViewProps {
  store: UserDataStore;
  isoDay: string;
  editMode: boolean;
  isHidden: (key: string) => boolean;
  onToggleHide: (key: string) => void;
  onToggleDone: (itemId: string) => void;
  onAddMoney: (category: string, amount: number, note?: string) => void;
  onRemoveMoney: (index: number) => void;
}

export const MoneyView: React.FC<MoneyViewProps> = ({
  store,
  isoDay,
  editMode,
  isHidden,
  onToggleHide,
  onToggleDone,
  onAddMoney,
  onRemoveMoney,
}) => {
  const { cfg } = store;
  const day = getDayRecord(store, isoDay);
  const { totals, byCategory, balance, saveRate } = computeMonthlyMoney(store, isoDay);
  const categories = ['Salary', 'Other income', ...getList(cfg, 'cats').map((x) => x[1]).filter(Boolean), 'Investment', 'Savings'];

  const [category, setCategory] = useState(categories[2] || 'Food');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [zakatAssets, setZakatAssets] = useState('');

  const handleAdd = () => {
    const val = Number(amount);
    if (!(val > 0)) return;
    onAddMoney(category, Math.round(val), note.trim() || undefined);
    setAmount('');
    setNote('');
  };

  const sortedCats = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const zakatDue = Math.max(0, Number(zakatAssets) || 0) * 0.025;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-7 space-y-4">
        <ScheduleSection
          listKey="money"
          title="My money schedule"
          sectionKey="Money:My money schedule"
          cfg={cfg}
          day={day}
          editMode={editMode}
          isHidden={isHidden('Money:My money schedule')}
          onToggleHide={onToggleHide}
          onToggleDone={onToggleDone}
        />

        <SectionCard
          title="Add entry"
          sectionKey="Money:Add entry"
          editMode={editMode}
          isHidden={isHidden('Money:Add entry')}
          onToggleHide={onToggleHide}
        >
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 min-w-[140px] min-h-[42px] px-3 py-1.5 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Rs"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-28 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] placeholder-[#a3a695]/60 tabular-nums"
            />
            <button
              type="button"
              onClick={handleAdd}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#d9ad4e] text-[#050807] text-sm font-bold hover:bg-[#f0cd7a] active:scale-[0.97] transition cursor-pointer"
            >
              Add
            </button>
          </div>
          <input
            type="text"
            placeholder="Optional note (e.g. groceries, masjid sadaqah)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-2.5 w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] placeholder-[#a3a695]/60"
          />

          {day.money.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#3a3320]/50 divide-y divide-[#3a3320]/40">
              {day.money.map((m, idx) => (
                <div key={`${m.category}-${idx}`} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-[#f1ecdd]">{m.category}</span>
                    {m.note && (
                      <span className="ml-2 text-xs text-[#a3a695] truncate">{m.note}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-[#f0cd7a] tabular-nums">
                      Rs {m.amount.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveMoney(idx)}
                      aria-label={`Remove ${m.category}`}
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
      </div>

      <div className="lg:col-span-5 space-y-4">
        <SectionCard
          title="This month"
          sectionKey="Money:This month"
          editMode={editMode}
          isHidden={isHidden('Money:This month')}
          onToggleHide={onToggleHide}
        >
          <div className="divide-y divide-[#3a3320]/45 text-sm">
            <div className="flex justify-between py-2 first:pt-0">
              <span className="text-[#a3a695]">Income</span>
              <span className="tabular-nums text-[#f1ecdd]">Rs {totals.in.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#a3a695]">Spent</span>
              <span className="tabular-nums text-[#f1ecdd]">Rs {totals.out.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#a3a695]">Invested</span>
              <span className="tabular-nums text-[#f1ecdd]">Rs {totals.inv.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#a3a695]">Saved</span>
              <span className="tabular-nums text-[#f1ecdd]">Rs {totals.save.toLocaleString()}</span>
            </div>
            <div className="flex items-baseline justify-between py-2.5">
              <span className="font-bold text-[#f1ecdd]">Left</span>
              <span className="text-3xl font-bold text-[#f0cd7a] tabular-nums">
                Rs {balance.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between py-2 last:pb-0">
              <span className="text-[#a3a695]">Saving and investing rate</span>
              <span className="tabular-nums font-bold text-[#f1ecdd]">{saveRate}%</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Where it goes"
          sectionKey="Money:Where it goes"
          editMode={editMode}
          isHidden={isHidden('Money:Where it goes')}
          onToggleHide={onToggleHide}
        >
          {sortedCats.length === 0 ? (
            <p className="text-sm text-[#a3a695]">Add an expense to see your breakdown.</p>
          ) : (
            <div className="space-y-3">
              {sortedCats.map(([cat, value]) => (
                <div key={cat}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#f1ecdd]">{cat}</span>
                    <span className="tabular-nums text-[#a3a695]">Rs {value.toLocaleString()}</span>
                  </div>
                  <div className="nizam-progress">
                    <div
                      className="nizam-progress-fill"
                      style={{ transform: `scaleX(${totals.out > 0 ? value / totals.out : 0})` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Quick Zakat check (2.5%)"
          sectionKey="Money:Quick Zakat check"
          subtitle="Net eligible savings, gold, silver, and investments"
          editMode={editMode}
          isHidden={isHidden('Money:Quick Zakat check')}
          onToggleHide={onToggleHide}
        >
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0"
              placeholder="Net wealth (Rs)"
              value={zakatAssets}
              onChange={(e) => setZakatAssets(e.target.value)}
              className="flex-1 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] placeholder-[#a3a695]/60 tabular-nums"
            />
            <div className="text-right shrink-0">
              <div className="text-xs text-[#a3a695]">Due</div>
              <div className="text-lg font-bold text-[#f0cd7a] tabular-nums">
                Rs {Math.round(zakatDue).toLocaleString()}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};
