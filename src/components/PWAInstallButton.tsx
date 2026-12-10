import {Download, Share, Smartphone} from 'lucide-react';
import React, {useState} from 'react';
import {useFinanceStore} from '../hooks/useFinanceStore';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{compact?: boolean}> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const {t} = useFinanceStore();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] font-bold shadow-md shadow-[#D4AF37]/15 hover:brightness-105 transition-all whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[40px] px-3 text-xs' : 'w-full min-h-[46px] px-4 text-xs'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.settings.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 text-[#B58E24] dark:text-[#D4AF37] font-semibold hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap shrink-0 ${
            compact ? 'min-h-[40px] px-3 text-xs' : 'w-full min-h-[46px] px-4 text-xs'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>{t.settings.installOnIos}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-[#D4AF37]/25 p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-semibold text-neutral-900 dark:text-[#F4F1EA]">
                {t.settings.iosGuideTitle}
              </h3>
              <ol className="space-y-2.5 text-sm text-neutral-600 dark:text-neutral-300">
                <li className="flex items-center gap-2">
                  <span className="font-mono-num text-[#D4AF37] font-bold">1.</span>
                  <span>{t.settings.iosStep1}</span>
                  <Share className="w-4 h-4 text-[#D4AF37] shrink-0" />
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono-num text-[#D4AF37] font-bold">2.</span>
                  <span>{t.settings.iosStep2}</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-neutral-100 dark:bg-white/[0.08] text-sm font-medium text-neutral-900 dark:text-[#F4F1EA]"
              >
                {t.settings.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
