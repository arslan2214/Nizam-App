import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Moon,
  Pencil,
  Sun,
  Wallet,
  WifiOff,
  Check,
  LogOut,
} from 'lucide-react';
import { LoginScreen } from './components/LoginScreen';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SectionCard } from './components/SectionCard';
import { SectionEditor } from './components/SectionEditor';
import { DeenView } from './components/views/DeenView';
import { HealthView } from './components/views/HealthView';
import { MoneyView } from './components/views/MoneyView';
import { StudySetupView } from './components/views/StudySetupView';
import { TodayView } from './components/views/TodayView';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import { MOTIVATIONS, PRAYERS, toIsoDate } from './lib/constants';
import { formatDisplayDate } from './lib/prayer';
import {
  createEmptyStore,
  getActiveSessionId,
  loadAccounts,
  loadUserData,
  mergeStores,
  saveAccounts,
  saveUserData,
  setActiveSessionId,
  updateDayRecord,
} from './lib/storage';
import type {
  BackupPayload,
  LocalAccount,
  NizamConfig,
  PrayerName,
  PrayerStatus,
  TabId,
  UserDataStore,
} from './types';

const NAV_ITEMS: Array<{ id: TabId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'Today', label: 'Today', shortLabel: 'Today', icon: Sun },
  { id: 'Deen', label: 'Deen', shortLabel: 'Deen', icon: Moon },
  { id: 'Health', label: 'Health', shortLabel: 'Health', icon: HeartPulse },
  { id: 'Money', label: 'Money', shortLabel: 'Money', icon: Wallet },
  { id: 'Study', label: 'Study & setup', shortLabel: 'Study', icon: BookOpen },
];

const EDIT_MAP: Record<TabId, Array<[string, string]>> = {
  Today: [['today', 'Routine']],
  Deen: [
    ['deen', 'Deen schedule'],
    ['extra', 'Adhkar and habits'],
  ],
  Health: [
    ['health', 'Health schedule'],
    ['w', 'Workout for this weekday'],
    ['foods', 'Foods and kcal'],
    ['cnt', 'Counters'],
  ],
  Money: [
    ['money', 'Money schedule'],
    ['cats', 'Expense categories'],
  ],
  Study: [
    ['study', 'Study schedule'],
    ['subs', 'Subjects'],
  ],
};

export default function App() {
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled } = usePWAInstall();

  const [accounts, setAccounts] = useState<LocalAccount[]>(() => loadAccounts());
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() => {
    const saved = getActiveSessionId();
    const list = loadAccounts();
    return saved && list.some((a) => a.id === saved) ? saved : null;
  });

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeAccountId) || null,
    [accounts, activeAccountId]
  );

  const [store, setStore] = useState<UserDataStore>(() =>
    activeAccountId ? loadUserData(activeAccountId) : createEmptyStore()
  );

  const [isoDay, setIsoDay] = useState<string>(() => toIsoDate(new Date()));
  const [tab, setTab] = useState<TabId>('Today');
  const [editMode, setEditMode] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [toast, setToast] = useState<string | null>(null);

  // Tick live clock every 30s so next prayer countdown updates smoothly
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-save active user store to localStorage whenever modified
  useEffect(() => {
    if (!activeAccountId) return;
    saveUserData(activeAccountId, store);
  }, [activeAccountId, store]);

  // Dismiss toast automatically
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = (message: string) => setToast(message);

  const handleLogin = (account: LocalAccount, remember: boolean) => {
    const updated = accounts.map((a) =>
      a.id === account.id ? { ...a, lastLoginAt: Date.now() } : a
    );
    setAccounts(updated);
    saveAccounts(updated);
    setActiveSessionId(account.id, remember);
    setStore(loadUserData(account.id));
    setActiveAccountId(account.id);
    setTab('Today');
    setEditMode(false);
    notify(`Assalamu Alaikum, ${account.name}`);
  };

  const handleCreateAccount = (
    name: string,
    identifier: string,
    pinHash: string,
    remember: boolean
  ) => {
    const newAccount: LocalAccount = {
      id: `acc-${Date.now()}`,
      name,
      identifier,
      pinHash: pinHash || undefined,
      createdAt: Date.now(),
      lastLoginAt: Date.now(),
    };
    const nextAccounts = [...accounts, newAccount];
    setAccounts(nextAccounts);
    saveAccounts(nextAccounts);

    const freshStore = createEmptyStore();
    saveUserData(newAccount.id, freshStore);
    setStore(freshStore);
    setActiveSessionId(newAccount.id, remember);
    setActiveAccountId(newAccount.id);
    setTab('Today');
    setEditMode(false);
    notify(`Welcome to Nizam, ${name}`);
  };

  const handleRestoreBackup = (payload: BackupPayload, remember: boolean) => {
    const id = payload.account.id || `acc-${Date.now()}`;
    const existing = accounts.find((a) => a.id === id || a.identifier === payload.account.identifier);

    let targetId = id;
    let nextAccounts = accounts;

    if (existing) {
      targetId = existing.id;
      const merged = mergeStores(loadUserData(targetId), payload.data);
      saveUserData(targetId, merged);
      setStore(merged);
      nextAccounts = accounts.map((a) =>
        a.id === targetId ? { ...a, lastLoginAt: Date.now() } : a
      );
    } else {
      const restored: LocalAccount = {
        id: targetId,
        name: payload.account.name || 'Restored Profile',
        identifier: payload.account.identifier || 'local',
        createdAt: payload.account.createdAt || Date.now(),
        lastLoginAt: Date.now(),
      };
      nextAccounts = [...accounts, restored];
      saveUserData(targetId, payload.data);
      setStore(payload.data);
    }

    setAccounts(nextAccounts);
    saveAccounts(nextAccounts);
    setActiveSessionId(targetId, remember);
    setActiveAccountId(targetId);
    setTab('Today');
    setEditMode(false);
    notify('Backup restored and ready offline.');
  };

  const handleLogout = () => {
    setActiveSessionId(null, false);
    setActiveAccountId(null);
    setEditMode(false);
  };

  // Store mutation helpers
  const updateConfig = (patch: Partial<NizamConfig>) => {
    setStore((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      cfg: { ...prev.cfg, ...patch },
    }));
  };

  const updateList = (listKey: string, nextItems: string[][]) => {
    setStore((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      cfg: {
        ...prev.cfg,
        L: {
          ...(prev.cfg.L || {}),
          [listKey]: nextItems,
        },
      },
    }));
  };

  const toggleHide = (sectionKey: string) => {
    setStore((prev) => {
      const current = prev.cfg.hide || [];
      const next = current.includes(sectionKey)
        ? current.filter((k) => k !== sectionKey)
        : [...current, sectionKey];
      return {
        ...prev,
        updatedAt: Date.now(),
        cfg: { ...prev.cfg, hide: next },
      };
    });
  };

  const isHidden = (sectionKey: string) => (store.cfg.hide || []).includes(sectionKey);

  const toggleDone = (itemId: string) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        done: { ...d.done, [itemId]: !d.done[itemId] },
      }))
    );
  };

  const setPrayer = (prayer: PrayerName, status: PrayerStatus) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        p: { ...d.p, [prayer]: status },
      }))
    );
  };

  const setQuranPages = (pages: number) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        q: Math.max(0, pages),
      }))
    );
  };

  const updateTasbih = (count: number) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        tasbih: Math.max(0, count),
      }))
    );
  };

  const addFood = (name: string, kcal: number) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        food: [...d.food, { name, kcal }],
      }))
    );
  };

  const removeFood = (index: number) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        food: d.food.filter((_, idx) => idx !== index),
      }))
    );
  };

  const setCounter = (key: string, value: number) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        n: { ...d.n, [key]: Math.max(0, value) },
      }))
    );
  };

  const addMoney = (category: string, amount: number, note?: string) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        money: [...d.money, { category, amount, note }],
      }))
    );
  };

  const removeMoney = (index: number) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        money: d.money.filter((_, idx) => idx !== index),
      }))
    );
  };

  const toggleLecture = (subject: string) => {
    setStore((prev) =>
      updateDayRecord(prev, isoDay, (d) => ({
        ...d,
        lec: { ...d.lec, [subject]: !d.lec[subject] },
      }))
    );
  };

  const handleMergeBackupStore = (incoming: UserDataStore, mode: 'merge' | 'replace') => {
    setStore((prev) => (mode === 'merge' ? mergeStores(prev, incoming) : { ...incoming, updatedAt: Date.now() }));
  };

  const shiftDay = (delta: number) => {
    const d = new Date(`${isoDay}T12:00:00`);
    d.setDate(d.getDate() + delta);
    setIsoDay(toIsoDate(d));
  };

  const todayIso = toIsoDate(new Date());
  const weekday = new Date(`${isoDay}T12:00:00`).getDay();
  const dailyMotivation = MOTIVATIONS[new Date(`${isoDay}T12:00:00`).getDate() % MOTIVATIONS.length];

  if (!activeAccount) {
    return (
      <MotionConfig reducedMotion="user">
        <LoginScreen
          accounts={accounts}
          onLogin={handleLogin}
          onCreateAccount={handleCreateAccount}
          onRestoreBackup={handleRestoreBackup}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col">
        <div className="mosque-horizon" aria-hidden="true" />

        {/* Single-row top header following the 3-zone Top Bar Contract */}
        <header className="sticky top-0 z-30 h-[56px] md:h-[64px] bg-[#050807]/90 backdrop-blur-md border-b border-[#3a3320]/80">
          <div className="h-full max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
            {/* Zone 1: Brand Title */}
            <button
              type="button"
              onClick={() => {
                setTab('Today');
                setEditMode(false);
              }}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <img
                src="/assets/aistudio/icon-192_992b8649.png"
                alt="Nizam emblem"
                className="w-7 h-7 rounded-lg"
              />
              <span className="font-display text-2xl font-bold text-[#d9ad4e] leading-none">
                Nizam
              </span>
            </button>

            {/* Zone 2: Desktop nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6"
            >
              {NAV_ITEMS.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setEditMode(false);
                    }}
                    className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition cursor-pointer ${
                      active
                        ? 'font-bold text-[#f0cd7a]'
                        : 'font-medium text-[#a3a695] hover:text-[#f1ecdd]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="desktop-nav-underline"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#d9ad4e]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Single primary action */}
            <div className="shrink-0 flex items-center">
              {isInstallable || !isInstalled ? (
                <PWAInstallButton variant="header" />
              ) : (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#3a3320] text-sm text-[#f1ecdd] hover:bg-[#14221d] whitespace-nowrap shrink-0 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-[#d9ad4e]" />
                  <span>Sign out</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main content canvas */}
        <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-24 md:pb-14">
          {/* Date navigation & status toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="min-w-0">
              <div className="text-sm text-[#a3a695] truncate">
                Assalamu Alaikum, <span className="text-[#f1ecdd] font-medium">{activeAccount.name}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{formatDisplayDate(isoDay)}</span>
                {!isOnline && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#f0cd7a]">
                      <WifiOff className="w-3.5 h-3.5" />
                      Offline
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-[#a3a695]/85 mt-0.5">
                Saved privately on this device · Ready offline
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftDay(-1)}
                aria-label="Previous day"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#0e1714] border border-[#3a3320] text-[#f1ecdd] hover:bg-[#14221d] transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <label className="relative flex items-center">
                <Calendar className="w-4 h-4 text-[#d9ad4e] absolute left-3 pointer-events-none md:hidden" />
                <input
                  type="date"
                  aria-label="Select date"
                  value={isoDay}
                  onChange={(e) => e.target.value && setIsoDay(e.target.value)}
                  className="min-h-[40px] pl-9 md:pl-3 pr-2.5 rounded-xl bg-[#0e1714] border border-[#3a3320] text-sm text-[#f1ecdd] tabular-nums"
                />
              </label>
              <button
                type="button"
                onClick={() => shiftDay(1)}
                aria-label="Next day"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#0e1714] border border-[#3a3320] text-[#f1ecdd] hover:bg-[#14221d] transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              {isoDay !== todayIso && (
                <button
                  type="button"
                  onClick={() => setIsoDay(todayIso)}
                  className="min-h-[40px] px-3 rounded-xl border border-[#d9ad4e]/60 text-xs font-bold text-[#f0cd7a] hover:bg-[#14221d] transition cursor-pointer whitespace-nowrap"
                >
                  Today
                </button>
              )}
            </div>
          </div>

          {/* Daily Quranic / Hadith Reminder banner matching the attached PDF */}
          <section className="rounded-2xl bg-[#0e1714]/95 border border-[#3a3320] px-4 sm:px-5 py-3.5 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="text-base sm:text-lg text-[#f0cd7a] leading-snug">
              {dailyMotivation.text}{' '}
              <span className="text-sm text-[#a3a695] font-normal">
                {dailyMotivation.ref}
              </span>
            </div>
            <p
              dir="rtl"
              className="font-display text-lg text-[#d9ad4e]/90 leading-snug shrink-0 hidden md:block"
            >
              {dailyMotivation.ar}
            </p>
          </section>

          {/* Edit this section button */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition cursor-pointer border ${
                editMode
                  ? 'bg-[#d9ad4e] text-[#050807] border-[#d9ad4e] font-bold'
                  : 'bg-[#0e1714] text-[#f1ecdd] border-[#3a3320] hover:bg-[#14221d]'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editMode ? 'Finish editing' : 'Edit this section'}</span>
            </button>
            {editMode && (
              <span className="text-xs text-[#a3a695]">
                Customize items or hide cards you do not need.
              </span>
            )}
          </div>

          {/* Inline section editors when edit mode is active */}
          <AnimatePresence>
            {editMode && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 mb-5"
              >
                {EDIT_MAP[tab].map(([key, title]) => (
                  <SectionEditor
                    key={key === 'w' ? `w_${weekday}` : key}
                    listKey={key === 'w' ? `w_${weekday}` : key}
                    title={title}
                    cfg={store.cfg}
                    onUpdateList={updateList}
                  />
                ))}
                {tab === 'Health' && (
                  <p className="text-xs text-[#a3a695] px-1">
                    Change the date at the top to edit another weekday&apos;s workout.
                  </p>
                )}
                {tab === 'Deen' && (
                  <SectionCard title="Jamaat times" subtitle="Optional local masjid congregation times">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                      {PRAYERS.map((p) => {
                        const fieldKey = p === 'Fajr' ? 'jam' : (`j_${p}` as keyof NizamConfig);
                        const val = (store.cfg[fieldKey] as string) || '';
                        return (
                          <div key={p}>
                            <label htmlFor={`jam-${p}`} className="block text-xs text-[#a3a695] mb-1">
                              {p}
                            </label>
                            <input
                              id={`jam-${p}`}
                              type="time"
                              value={val}
                              onChange={(e) => updateConfig({ [fieldKey]: e.target.value })}
                              className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-sm text-[#f1ecdd] tabular-nums"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </SectionCard>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Tab View with smooth transitions */}
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {tab === 'Today' && (
                <TodayView
                  store={store}
                  isoDay={isoDay}
                  now={now}
                  editMode={editMode}
                  isHidden={isHidden}
                  onToggleHide={toggleHide}
                  onToggleDone={toggleDone}
                  onSetPrayer={setPrayer}
                  onSelectDay={(d) => setIsoDay(d)}
                />
              )}
              {tab === 'Deen' && (
                <DeenView
                  store={store}
                  isoDay={isoDay}
                  editMode={editMode}
                  isHidden={isHidden}
                  onToggleHide={toggleHide}
                  onToggleDone={toggleDone}
                  onSetPrayer={setPrayer}
                  onSetQuranPages={setQuranPages}
                  onUpdateTasbih={updateTasbih}
                  onUpdateConfig={updateConfig}
                />
              )}
              {tab === 'Health' && (
                <HealthView
                  store={store}
                  isoDay={isoDay}
                  editMode={editMode}
                  isHidden={isHidden}
                  onToggleHide={toggleHide}
                  onToggleDone={toggleDone}
                  onAddFood={addFood}
                  onRemoveFood={removeFood}
                  onSetCounter={setCounter}
                  onUpdateConfig={updateConfig}
                />
              )}
              {tab === 'Money' && (
                <MoneyView
                  store={store}
                  isoDay={isoDay}
                  editMode={editMode}
                  isHidden={isHidden}
                  onToggleHide={toggleHide}
                  onToggleDone={toggleDone}
                  onAddMoney={addMoney}
                  onRemoveMoney={removeMoney}
                />
              )}
              {tab === 'Study' && (
                <StudySetupView
                  account={activeAccount}
                  store={store}
                  isoDay={isoDay}
                  editMode={editMode}
                  isHidden={isHidden}
                  onToggleHide={toggleHide}
                  onToggleDone={toggleDone}
                  onToggleLecture={toggleLecture}
                  onSetStudyHours={(hrs) => setCounter('hrs', hrs)}
                  onUpdateConfig={updateConfig}
                  onMergeBackupStore={handleMergeBackupStore}
                  onLogout={handleLogout}
                  onNotify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile bottom thumb-zone tab navigation */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0e1714]/95 backdrop-blur-md border-t border-[#3a3320] pb-[env(safe-area-inset-bottom,0px)]"
        >
          <div className="grid grid-cols-5 h-[62px] px-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setEditMode(false);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl my-1 transition cursor-pointer ${
                    active
                      ? 'bg-[#d9ad4e] text-[#050807]'
                      : 'text-[#a3a695] active:bg-[#14221d]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  <span className="text-[11px] font-bold leading-tight mt-0.5 whitespace-nowrap">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Toast confirmation banner */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] px-4 py-2.5 rounded-xl bg-[#14221d] border border-[#d9ad4e]/70 text-sm text-[#f1ecdd] shadow-xl inline-flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-[#d9ad4e] shrink-0" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
