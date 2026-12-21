import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, KeyRound, Upload, User, ShieldCheck, LogIn } from 'lucide-react';
import { MOTIVATIONS } from '../lib/constants';
import { formatHijriDate } from '../lib/prayer';
import { hashPin, parseBackupFileText } from '../lib/storage';
import type { BackupPayload, LocalAccount } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginScreenProps {
  accounts: LocalAccount[];
  onLogin: (account: LocalAccount, remember: boolean) => void;
  onCreateAccount: (name: string, identifier: string, pinHash: string, remember: boolean) => void;
  onRestoreBackup: (payload: BackupPayload, remember: boolean) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  accounts,
  onLogin,
  onCreateAccount,
  onRestoreBackup,
}) => {
  const [mode, setMode] = useState<'signin' | 'create'>(accounts.length > 0 ? 'signin' : 'create');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState(accounts[0]?.identifier || '');
  const [pin, setPin] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todayIso = new Date().toISOString().slice(0, 10);
  const hijriToday = formatHijriDate(todayIso);
  const dailyVerse = MOTIVATIONS[new Date().getDate() % MOTIVATIONS.length];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanId = identifier.trim().toLowerCase();

    if (mode === 'create') {
      const cleanName = name.trim();
      if (!cleanName) {
        setError('Please enter your name.');
        return;
      }
      if (!cleanId) {
        setError('Please enter an email or username.');
        return;
      }
      if (accounts.some((a) => a.identifier.toLowerCase() === cleanId)) {
        setError('An account with this username already exists. Switch to Sign In.');
        return;
      }
      if (pin.trim() && pin.trim().length < 4) {
        setError('Optional PIN must be at least 4 digits.');
        return;
      }
      setSubmitting(true);
      const pinHash = pin.trim() ? await hashPin(pin) : '';
      setSubmitting(false);
      onCreateAccount(cleanName, cleanId, pinHash, remember);
      return;
    }

    // Sign in mode
    const found = accounts.find((a) => a.identifier.toLowerCase() === cleanId);
    if (!found) {
      setError('No local account found with that email or username. Create one first.');
      return;
    }
    setSubmitting(true);
    if (found.pinHash) {
      const attempt = await hashPin(pin);
      if (attempt !== found.pinHash) {
        setSubmitting(false);
        setError('Incorrect PIN. Please try again.');
        return;
      }
    }
    setSubmitting(false);
    onLogin(found, remember);
  };

  const handleQuickSwitch = (account: LocalAccount) => {
    setError('');
    if (account.pinHash) {
      setMode('signin');
      setIdentifier(account.identifier);
      setPin('');
      return;
    }
    onLogin(account, remember);
  };

  const handleImportClick = () => {
    setError('');
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = parseBackupFileText(text);
      onRestoreBackup(payload, remember);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden">
      <div className="mosque-horizon" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex-1 flex flex-col justify-center">
        {/* Top utility row */}
        <div className="flex items-center justify-between gap-4 mb-6 lg:mb-10">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/icon-192_992b8649.png"
              alt="Nizam star emblem"
              className="w-9 h-9 rounded-xl border border-[#3a3320]"
            />
            <span className="font-display text-2xl font-bold text-[#d9ad4e] tracking-wide whitespace-nowrap">
              Nizam
            </span>
          </div>
          <PWAInstallButton variant="header" />
        </div>

        {/* Main responsive split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Showcase: Islamic Calligraphy, Shahada PNG & Inspiration */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between rounded-3xl bg-[#0e1714]/88 border border-[#3a3320] p-6 sm:p-8 lg:p-10 relative overflow-hidden"
          >
            {/* Subtle rotating geometric ornament in background corner */}
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              className="animate-slow-spin pointer-events-none absolute -top-24 -right-24 w-72 h-72 stroke-[#d9ad4e]/15 fill-none"
              strokeWidth="1.2"
            >
              <rect x="45" y="45" width="110" height="110" />
              <rect x="45" y="45" width="110" height="110" transform="rotate(45 100 100)" />
              <circle cx="100" cy="100" r="68" />
            </svg>

            <div className="relative z-10">
              <p className="font-display text-2xl sm:text-3xl text-[#f0cd7a] leading-relaxed text-center lg:text-left" dir="rtl">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#a3a695] text-center lg:text-left">
                Assalamu Alaikum{hijriToday ? ` · ${hijriToday}` : ''}
              </p>

              {/* Attached Shahada Calligraphy PNG seamlessly blended */}
              <div className="mt-6 sm:mt-8 rounded-2xl bg-[#050807] border border-[#3a3320]/90 overflow-hidden px-2 py-1 relative">
                <div className="relative w-full aspect-[2.15/1] overflow-hidden flex items-center justify-center">
                  <img
                    src="/assets/aistudio/image_554d3283.png"
                    alt="La ilaha illallah Muhammadur Rasulullah calligraphy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center scale-[1.16] shahada-blend select-none"
                  />
                </div>
                <p className="text-center text-xs text-[#a3a695] pb-2.5 px-3">
                  La ilaha illallah Muhammadur Rasulullah
                </p>
              </div>

              <div className="mt-7 sm:mt-8 text-center lg:text-left">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f1ecdd] leading-tight [text-wrap:balance]">
                  Begin each day with <span className="text-[#d9ad4e]">discipline</span> and barakah.
                </h1>
                <p className="mt-3 text-base text-[#a3a695] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Track your five daily prayers, Quran pace, adhkar, health and workouts, finances, and study in one calm offline companion built for Muslims.
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-8 pt-6 border-t border-[#3a3320]/70">
              <p className="font-display text-lg sm:text-xl text-[#f0cd7a] leading-snug" dir="rtl">
                {dailyVerse.ar}
              </p>
              <p className="mt-1.5 text-sm text-[#f1ecdd]/90">
                &ldquo;{dailyVerse.text}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#a3a695]">{dailyVerse.ref}</p>
            </div>
          </motion.div>

          {/* Right Auth Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 rounded-3xl bg-[#0e1714]/95 border border-[#3a3320] p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-[#050807] border border-[#3a3320] p-2.5 flex items-center justify-center mb-3 shadow-lg">
                  <img
                    src="/assets/aistudio/icon-512_bb0900b5.png"
                    alt="Rub el Hizb emblem"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#f1ecdd]">
                  {mode === 'create' ? 'Create Your Profile' : 'Welcome Back'}
                </h2>
                <p className="text-sm text-[#a3a695] mt-0.5">
                  Private on your device · Works 100% offline
                </p>
              </div>

              {/* Segmented tab switcher */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#050807] border border-[#3a3320]/80 mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError('');
                  }}
                  className={`min-h-[40px] rounded-lg text-sm font-bold transition cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-[#d9ad4e] text-[#050807]'
                      : 'text-[#a3a695] hover:text-[#f1ecdd]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('create');
                    setError('');
                  }}
                  className={`min-h-[40px] rounded-lg text-sm font-bold transition cursor-pointer ${
                    mode === 'create'
                      ? 'bg-[#d9ad4e] text-[#050807]'
                      : 'text-[#a3a695] hover:text-[#f1ecdd]'
                  }`}
                >
                  New Account
                </button>
              </div>

              <AnimatePresence mode="wait">
                <motion.form
                  key={mode}
                  initial={{ opacity: 0, x: mode === 'create' ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: mode === 'create' ? -10 : 10 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  {mode === 'create' && (
                    <div>
                      <label htmlFor="login-name" className="block text-xs font-medium text-[#a3a695] mb-1.5">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#a3a695] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="login-name"
                          type="text"
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Muhammad Arslan"
                          className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#050807] border border-[#3a3320] text-[#f1ecdd] placeholder-[#a3a695]/55 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="login-id" className="block text-xs font-medium text-[#a3a695] mb-1.5">
                      Email or Username
                    </label>
                    <div className="relative">
                      <LogIn className="w-4 h-4 text-[#a3a695] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="login-id"
                        type="text"
                        autoComplete="username"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="you@example.com or username"
                        className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#050807] border border-[#3a3320] text-[#f1ecdd] placeholder-[#a3a695]/55 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="login-pin" className="block text-xs font-medium text-[#a3a695] mb-1.5">
                      {mode === 'create' ? 'Passcode PIN (optional, min 4 digits)' : 'Passcode PIN (leave blank if none)'}
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#a3a695] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="login-pin"
                        type="password"
                        inputMode="numeric"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        placeholder="••••"
                        className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#050807] border border-[#3a3320] text-[#f1ecdd] placeholder-[#a3a695]/55 text-sm tracking-widest"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-sm text-[#a3a695] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="w-4 h-4 accent-[#d9ad4e] rounded"
                    />
                    <span>Keep me signed in on this device</span>
                  </label>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl bg-[#d96b6b]/12 border border-[#d96b6b]/40 px-3.5 py-2.5 text-sm text-[#f4b0b0]"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#d9ad4e] text-[#050807] text-base font-bold hover:bg-[#f0cd7a] active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {mode === 'create' ? 'Enter Nizam' : 'Sign In'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.form>
              </AnimatePresence>

              {/* Saved local accounts */}
              {accounts.length > 0 && mode === 'signin' && (
                <div className="mt-6 pt-5 border-t border-[#3a3320]/60">
                  <p className="text-xs text-[#a3a695] mb-2.5">Saved profiles on this device</p>
                  <div className="space-y-2">
                    {accounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => handleQuickSwitch(acc)}
                        className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[#050807] border border-[#3a3320]/80 hover:border-[#d9ad4e]/70 flex items-center justify-between gap-3 text-left transition cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#f1ecdd] truncate">{acc.name}</div>
                          <div className="text-xs text-[#a3a695] truncate">
                            {acc.identifier}
                            {acc.pinHash ? ' · PIN protected' : ''}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#d9ad4e] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-[#3a3320]/60 space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleImportClick}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#3a3320] text-sm text-[#f1ecdd] hover:bg-[#14221d] transition cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#d9ad4e]" />
                <span>Restore from Backup (.json)</span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-xs text-[#a3a695]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d9ad4e] shrink-0" />
                <span>Your records stay on your device · Zero cloud tracking</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
