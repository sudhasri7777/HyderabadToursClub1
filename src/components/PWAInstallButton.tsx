import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/25 bg-[#052FAE] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Download className="w-4 h-4" />
        <span>Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuideModal(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/25 bg-[#052FAE] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Download className="w-4 h-4" />
        <span>{isIOS ? 'Install on iOS' : 'Install App'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuideModal(false);
          }}
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#052FAE] border border-white/15 p-6 shadow-2xl text-white">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h3 id="pwa-install-title" className="font-display text-[24px] font-medium text-white">
                Install Hyderabad Tours Club
              </h3>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install instructions"
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-white/20 text-blue-100 hover:text-white hover:border-white/40 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="text-[14px] leading-[1.6] text-blue-100 space-y-2">
                <p>Add this tour app to your iPhone or iPad home screen for offline itinerary access:</p>
                <p className="flex items-center gap-1.5 text-white font-medium">
                  1. Tap <Share className="w-4 h-4 text-blue-200 inline" /> <strong>Share</strong> in Safari&apos;s toolbar.
                </p>
                <p className="text-white font-medium">
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </p>
              </div>
            ) : (
              <div className="text-[14px] leading-[1.6] text-blue-100 space-y-2">
                <p>Install this web app on your device for full-screen standalone access and offline tour viewing:</p>
                <p className="text-white font-medium">
                  1. Open your browser menu (or address bar install icon).
                </p>
                <p className="text-white font-medium">
                  2. Choose <strong>Install Hyderabad Tours Club</strong> / <strong>Add to Home screen</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full h-10 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
