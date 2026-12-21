import React, { useState } from 'react';
import { Download, Share, Smartphone, X, Check, Copy, Package } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
  initialTab?: 'install' | 'apk';
  labelOverride?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  initialTab = 'install',
  labelOverride,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<'install' | 'apk'>(initialTab);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled && variant === 'header') {
    return null;
  }

  if (isInstalled && variant === 'card' && initialTab === 'install') {
    return (
      <div className="flex items-center gap-2 text-sm text-[#6ec48d]">
        <Check className="w-4 h-4 shrink-0" />
        <span>Installed on this device and ready for offline use.</span>
      </div>
    );
  }

  const handleAction = async () => {
    if (initialTab === 'apk') {
      setActiveTab('apk');
      setShowGuide(true);
      return;
    }
    if (isInstallable) {
      await install();
    } else {
      setActiveTab('install');
      setShowGuide(true);
    }
  };

  const handleCopyUrl = async () => {
    try {
      const appUrl = window.location.origin;
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      // clipboard blocked in some restricted iframes
    }
  };

  const buttonLabel =
    labelOverride ||
    (initialTab === 'apk'
      ? 'Get Android APK'
      : isInstallable
        ? 'Install app'
        : isIOS
          ? 'Add to Home Screen'
          : 'Install offline app');

  return (
    <>
      <button
        type="button"
        onClick={handleAction}
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#d9ad4e] text-[#050807] text-sm font-bold hover:bg-[#f0cd7a] active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer'
            : initialTab === 'apk'
              ? 'inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#3a3320] text-[#f1ecdd] text-sm font-medium hover:bg-[#14221d] active:scale-[0.98] transition whitespace-nowrap cursor-pointer'
              : 'inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#d9ad4e] text-[#050807] text-sm font-bold hover:bg-[#f0cd7a] active:scale-[0.98] transition whitespace-nowrap cursor-pointer'
        }
      >
        {initialTab === 'apk' ? (
          <Package className="w-4 h-4 shrink-0 text-[#d9ad4e]" />
        ) : (
          <Download className="w-4 h-4 shrink-0" />
        )}
        <span>{buttonLabel}</span>
      </button>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
            onClick={() => setShowGuide(false)}
          >
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0e1714] border border-[#3a3320] p-6 text-[#f1ecdd] shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/icon-192.png"
                    alt="Nizam app icon"
                    className="w-11 h-11 rounded-xl border border-[#3a3320]"
                  />
                  <div>
                    <h3 className="text-lg font-bold text-[#f0cd7a]">Get Nizam on Your Phone</h3>
                    <p className="text-xs text-[#a3a695]">Offline ready · No Play Store needed</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install guide"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#a3a695] hover:text-[#f1ecdd] hover:bg-[#14221d] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tab switcher: Quick Install vs Android APK */}
              <div className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#050807] border border-[#3a3320]/80">
                <button
                  type="button"
                  onClick={() => setActiveTab('install')}
                  className={`min-h-[38px] rounded-lg text-sm font-bold transition cursor-pointer ${
                    activeTab === 'install'
                      ? 'bg-[#d9ad4e] text-[#050807]'
                      : 'text-[#a3a695] hover:text-[#f1ecdd]'
                  }`}
                >
                  Direct Install
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('apk')}
                  className={`min-h-[38px] rounded-lg text-sm font-bold transition cursor-pointer ${
                    activeTab === 'apk'
                      ? 'bg-[#d9ad4e] text-[#050807]'
                      : 'text-[#a3a695] hover:text-[#f1ecdd]'
                  }`}
                >
                  Build APK (.apk)
                </button>
              </div>

              {activeTab === 'install' ? (
                <div className="mt-5 space-y-4 text-sm text-[#f1ecdd]/90">
                  {isIOS ? (
                    <>
                      <div className="flex gap-3 items-start">
                        <Share className="w-5 h-5 text-[#d9ad4e] shrink-0 mt-0.5" />
                        <p>
                          Tap the <strong>Share</strong> icon in Safari&apos;s toolbar at the bottom or top of your screen.
                        </p>
                      </div>
                      <div className="flex gap-3 items-start">
                        <Smartphone className="w-5 h-5 text-[#d9ad4e] shrink-0 mt-0.5" />
                        <p>
                          Scroll down and choose <strong>Add to Home Screen</strong>, then confirm <strong>Add</strong>.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex gap-3 items-start">
                        <Smartphone className="w-5 h-5 text-[#d9ad4e] shrink-0 mt-0.5" />
                        <p>
                          <strong>Android (Chrome / Edge):</strong> Open Nizam outside any preview frame, tap the browser menu (⋮), and choose{' '}
                          <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                        </p>
                      </div>
                      <div className="flex gap-3 items-start">
                        <Download className="w-5 h-5 text-[#d9ad4e] shrink-0 mt-0.5" />
                        <p>
                          <strong>Why this is easiest:</strong> It installs Nizam with your gold star icon, full-screen launch, and 100% offline prayer &amp; tracking support without needing Play Store or manual APK updates.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="mt-5 space-y-3.5 text-sm text-[#f1ecdd]/90">
                  <p className="text-xs text-[#a3a695] leading-relaxed">
                    This project includes a pre-configured <strong className="text-[#f0cd7a]">Capacitor + GitHub Actions</strong> builder that packages the entire app into a standalone <strong className="text-[#f1ecdd]">100% offline .apk</strong> (no browser redirect, no Play Store).
                  </p>
                  <ol className="space-y-2.5 list-decimal list-inside text-sm leading-relaxed">
                    <li>
                      Sync or push this project to your free <strong className="text-[#f1ecdd]">GitHub</strong> repository.
                    </li>
                    <li>
                      Open the <strong>Actions</strong> tab and run <strong>Build Nizam Android APK</strong> (takes ~3 minutes).
                    </li>
                    <li>
                      Under <strong>Artifacts</strong>, download <strong className="text-[#f0cd7a]">Nizam-Daily-Discipline-APK</strong>.
                    </li>
                    <li>
                      Unzip and install <strong className="text-[#f1ecdd]">Nizam-Daily-Discipline.apk</strong> directly on your Android phone.
                    </li>
                  </ol>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[#3a3320] bg-[#050807] text-sm text-[#f1ecdd] hover:border-[#d9ad4e]/70 inline-flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="w-4 h-4 text-[#6ec48d]" />
                          <span>App URL copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#d9ad4e]" />
                          <span>Copy app URL (for pwabuilder.com)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#d9ad4e] text-[#050807] font-bold hover:bg-[#f0cd7a] transition cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
