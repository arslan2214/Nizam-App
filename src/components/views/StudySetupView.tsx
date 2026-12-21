import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  LogOut,
  MapPin,
  Upload,
  WifiOff,
  HardDrive,
} from 'lucide-react';
import { CALC_METHODS, CITY_PRESETS } from '../../lib/constants';
import { getSubjectList } from '../../lib/metrics';
import { bearingToCompass, computeQiblaBearing } from '../../lib/prayer';
import {
  buildBackupPayload,
  getDayRecord,
  getEstimatedStorageKB,
  parseBackupFileText,
  triggerJsonDownload,
} from '../../lib/storage';
import type { CalculationMethod, LocalAccount, NizamConfig, UserDataStore } from '../../types';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { PWAInstallButton } from '../PWAInstallButton';
import { ScheduleSection } from '../ScheduleSection';
import { SectionCard } from '../SectionCard';

interface StudySetupViewProps {
  account: LocalAccount;
  store: UserDataStore;
  isoDay: string;
  editMode: boolean;
  isHidden: (key: string) => boolean;
  onToggleHide: (key: string) => void;
  onToggleDone: (itemId: string) => void;
  onToggleLecture: (subject: string) => void;
  onSetStudyHours: (hours: number) => void;
  onUpdateConfig: (patch: Partial<NizamConfig>) => void;
  onMergeBackupStore: (incomingStore: UserDataStore, mode: 'merge' | 'replace') => void;
  onLogout: () => void;
  onNotify: (msg: string) => void;
}

export const StudySetupView: React.FC<StudySetupViewProps> = ({
  account,
  store,
  isoDay,
  editMode,
  isHidden,
  onToggleHide,
  onToggleDone,
  onToggleLecture,
  onSetStudyHours,
  onUpdateConfig,
  onMergeBackupStore,
  onLogout,
  onNotify,
}) => {
  const { cfg } = store;
  const day = getDayRecord(store, isoDay);
  const subjects = getSubjectList(cfg);
  const isOnline = useOnlineStatus();
  const fileRef = useRef<HTMLInputElement>(null);

  const [locStatus, setLocStatus] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [copied, setCopied] = useState(false);

  const qiblaDeg = Math.round(
    computeQiblaBearing(Number(cfg.lat) || 33.6844, Number(cfg.lon) || 73.0479)
  );

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('Location is unavailable on this browser. Choose a city preset or enter latitude and longitude.');
      return;
    }
    setLocLoading(true);
    setLocStatus('Detecting your coordinates…');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        let city = 'My location';

        if (navigator.onLine) {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
            );
            if (res.ok) {
              const data = await res.json();
              city =
                data?.address?.city ||
                data?.address?.town ||
                data?.address?.county ||
                data?.address?.state ||
                'My location';
            }
          } catch {
            // gracefully fall back to 'My location'
          }
        }

        onUpdateConfig({ lat, lon, city });
        setLocLoading(false);
        setLocStatus(`Updated to ${city} (${lat}, ${lon}). Prayer times recalculated offline.`);
        onNotify(`Location set to ${city}`);
      },
      () => {
        setLocLoading(false);
        setLocStatus('Location permission blocked here. Pick a city preset or enter coordinates manually.');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleExportBackup = () => {
    const payload = buildBackupPayload(account, store);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerJsonDownload(`nizam-backup-${stamp}.json`, payload);
    onUpdateConfig({ lastBackup: new Date().toISOString() });
    onNotify('Backup downloaded. Use it to sync on another device offline.');
  };

  const handleCopyBackup = async () => {
    try {
      const payload = buildBackupPayload(account, store);
      await navigator.clipboard.writeText(JSON.stringify(payload));
      setCopied(true);
      onNotify('Backup JSON copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Could not copy automatically. Use Export Backup instead.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupFileText(text);
      onMergeBackupStore(parsed.data, importMode);
      onNotify(
        importMode === 'merge'
          ? 'Backup merged cleanly with your current records.'
          : 'Backup restored on this device.'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Invalid backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-7 space-y-4">
        <ScheduleSection
          listKey="study"
          title="My study schedule"
          sectionKey="Study:My study schedule"
          cfg={cfg}
          day={day}
          editMode={editMode}
          isHidden={isHidden('Study:My study schedule')}
          onToggleHide={onToggleHide}
          onToggleDone={onToggleDone}
        />

        <SectionCard
          title="Lectures this day"
          sectionKey="Study:Lectures this day"
          editMode={editMode}
          isHidden={isHidden('Study:Lectures this day')}
          onToggleHide={onToggleHide}
        >
          <div className="divide-y divide-[#3a3320]/45">
            {subjects.map((sub) => {
              const isDone = Boolean(day.lec[sub]);
              return (
                <div key={sub} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <span className={`text-[15px] ${isDone ? 'text-[#a3a695] line-through' : 'text-[#f1ecdd]'}`}>
                    {sub}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleLecture(sub)}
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
            <div className="flex items-center justify-between gap-3 pt-3">
              <label htmlFor="study-hrs" className="text-sm text-[#f1ecdd]">
                Hours studied (goal 2 to 3)
              </label>
              <input
                id="study-hrs"
                type="number"
                min={0}
                step="0.5"
                value={day.n.hrs || ''}
                placeholder="0"
                onChange={(e) => onSetStudyHours(Math.max(0, Number(e.target.value) || 0))}
                className="w-24 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] text-right tabular-nums"
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Settings"
          sectionKey="Study:Settings"
          subtitle={`Qibla bearing: ${qiblaDeg}° ${bearingToCompass(qiblaDeg)}`}
          editMode={editMode}
          isHidden={isHidden('Study:Settings')}
          onToggleHide={onToggleHide}
        >
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="cfg-jam" className="text-[#a3a695]">Fajr jamaat</label>
              <input
                id="cfg-jam"
                type="time"
                value={cfg.jam}
                onChange={(e) => onUpdateConfig({ jam: e.target.value })}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] tabular-nums"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="cfg-method" className="text-[#a3a695]">Calculation method</label>
              <select
                id="cfg-method"
                value={cfg.calcMethod || 'karachi'}
                onChange={(e) => onUpdateConfig({ calcMethod: e.target.value as CalculationMethod })}
                className="min-h-[40px] max-w-[230px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd]"
              >
                {Object.entries(CALC_METHODS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="cfg-asr" className="text-[#a3a695]">Asr juristic method</label>
              <select
                id="cfg-asr"
                value={cfg.asrHanafi === false ? 'shafi' : 'hanafi'}
                onChange={(e) => onUpdateConfig({ asrHanafi: e.target.value === 'hanafi' })}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd]"
              >
                <option value="hanafi">Hanafi</option>
                <option value="shafi">Shafi / Standard</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="cfg-preset" className="text-[#a3a695]">Quick city preset</label>
              <select
                id="cfg-preset"
                value=""
                onChange={(e) => {
                  const found = CITY_PRESETS.find((p) => p.city === e.target.value);
                  if (found) {
                    onUpdateConfig({ city: found.city, lat: found.lat, lon: found.lon });
                    setLocStatus(`Set to ${found.city}. Prayer times updated offline.`);
                  }
                }}
                className="min-h-[40px] max-w-[230px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd]"
              >
                <option value="">Choose a city…</option>
                {CITY_PRESETS.map((p) => (
                  <option key={p.city} value={p.city}>
                    {p.city}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="cfg-city" className="text-[#a3a695]">City name</label>
              <input
                id="cfg-city"
                type="text"
                value={cfg.city}
                onChange={(e) => onUpdateConfig({ city: e.target.value })}
                className="w-44 sm:w-56 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cfg-lat" className="block text-xs text-[#a3a695] mb-1">Latitude</label>
                <input
                  id="cfg-lat"
                  type="number"
                  step="0.0001"
                  value={cfg.lat}
                  onChange={(e) => onUpdateConfig({ lat: Number(e.target.value) })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="cfg-lon" className="block text-xs text-[#a3a695] mb-1">Longitude</label>
                <input
                  id="cfg-lon"
                  type="number"
                  step="0.0001"
                  value={cfg.lon}
                  onChange={(e) => onUpdateConfig({ lon: Number(e.target.value) })}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="cfg-start" className="text-[#a3a695]">Quran start date</label>
              <input
                id="cfg-start"
                type="date"
                value={cfg.start}
                onChange={(e) => onUpdateConfig({ start: e.target.value })}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#050807] border border-[#3a3320] text-[#f1ecdd] tabular-nums"
              />
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleUseLocation}
                disabled={locLoading}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#d9ad4e] text-[#050807] font-bold inline-flex items-center gap-2 hover:bg-[#f0cd7a] active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
              >
                <MapPin className="w-4 h-4" />
                <span>{locLoading ? 'Getting location…' : 'Use my location'}</span>
              </button>
              {locStatus && <p className="mt-2 text-xs text-[#a3a695]">{locStatus}</p>}
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <SectionCard
          title="Install Offline App"
          subtitle="Download directly to your phone or computer — no Play Store needed."
        >
          <p className="text-sm text-[#a3a695] leading-relaxed mb-4">
            Nizam caches all screens, icons, and prayer time math locally so it opens instantly without internet.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <PWAInstallButton variant="card" initialTab="install" />
            <PWAInstallButton variant="card" initialTab="apk" labelOverride="Get Android APK" />
          </div>
          <div className="mt-4 pt-3 border-t border-[#3a3320]/50 flex items-center justify-between text-xs text-[#a3a695]">
            <span className="inline-flex items-center gap-1.5">
              {isOnline ? <HardDrive className="w-3.5 h-3.5 text-[#d9ad4e]" /> : <WifiOff className="w-3.5 h-3.5 text-[#f0cd7a]" />}
              {isOnline ? 'Ready for offline use' : 'Currently offline'}
            </span>
            <span className="tabular-nums">Storage: {getEstimatedStorageKB()}</span>
          </div>
        </SectionCard>

        <SectionCard
          title="Sync & Backup"
          subtitle="Move or merge your records across devices using a private JSON file."
        >
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#d9ad4e] text-[#050807] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#f0cd7a] active:scale-[0.98] transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export backup (.json)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyBackup}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[#3a3320] text-sm text-[#f1ecdd] inline-flex items-center justify-center gap-2 hover:bg-[#14221d] transition cursor-pointer"
            >
              <Copy className="w-4 h-4 text-[#d9ad4e]" />
              <span>{copied ? 'Copied backup text' : 'Copy backup code'}</span>
            </button>

            <div className="pt-3 border-t border-[#3a3320]/50">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs text-[#a3a695]">Import mode</span>
                <div className="flex gap-1 p-0.5 rounded-lg bg-[#050807] border border-[#3a3320]/80">
                  <button
                    type="button"
                    onClick={() => setImportMode('merge')}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                      importMode === 'merge' ? 'bg-[#d9ad4e] text-[#050807] font-bold' : 'text-[#a3a695]'
                    }`}
                  >
                    Smart merge
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                      importMode === 'replace' ? 'bg-[#d9ad4e] text-[#050807] font-bold' : 'text-[#a3a695]'
                    }`}
                  >
                    Replace
                  </button>
                </div>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[#3a3320] text-sm text-[#f1ecdd] inline-flex items-center justify-center gap-2 hover:bg-[#14221d] transition cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#d9ad4e]" />
                <span>Import & sync backup (.json)</span>
              </button>
            </div>

            {cfg.lastBackup && (
              <p className="text-xs text-[#a3a695]">
                Last backup: {new Date(cfg.lastBackup).toLocaleString()}
              </p>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Account">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-base font-bold text-[#f1ecdd] truncate">{account.name}</div>
              <div className="text-xs text-[#a3a695] truncate">
                {account.identifier} · Saved locally
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#3a3320] text-sm text-[#f1ecdd] hover:bg-[#14221d] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#d9ad4e]" />
              <span>Switch</span>
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};
