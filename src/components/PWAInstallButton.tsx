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
        className="inline-flex items-center gap-2 px-4 py-3 rounded-[14px] border border-[#E2E5EB] bg-white hover:border-[#0E131F] text-[#0E131F] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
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
        className="inline-flex items-center gap-2 px-4 py-3 rounded-[14px] border border-[#E2E5EB] bg-white hover:border-[#0E131F] text-[#0E131F] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
      >
        <Download className="w-4 h-4" />
        <span>{isIOS ? 'Install on iOS' : 'Install App'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E131F]/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuideModal(false);
          }}
        >
          <div className="w-full max-w-sm rounded-[22px] bg-white border border-[#E2E5EB] p-6 shadow-2xl text-[#0E131F]">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h3 id="pwa-install-title" className="font-display text-[22px] font-bold text-[#0E131F]">
                Install Hyderabad Tours Club
              </h3>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install instructions"
                className="h-8 w-8 inline-flex items-center justify-center rounded-[10px] border border-[#E2E5EB] text-[#475569] hover:text-[#0E131F] hover:border-[#0E131F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="text-[14px] leading-[1.6] text-[#475569] space-y-2">
                <p>Add this tour app to your iPhone or iPad home screen for offline itinerary access:</p>
                <p className="flex items-center gap-1.5 text-[#0E131F] font-medium">
                  1. Tap <Share className="w-4 h-4 text-[#B45309] inline" /> <strong>Share</strong> in Safari&apos;s toolbar.
                </p>
                <p className="text-[#0E131F] font-medium">
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </p>
              </div>
            ) : (
              <div className="text-[14px] leading-[1.6] text-[#475569] space-y-2">
                <p>Install this web app on your device for full-screen standalone access and offline tour viewing:</p>
                <p className="text-[#0E131F] font-medium">
                  1. Open your browser menu (or address bar install icon).
                </p>
                <p className="text-[#0E131F] font-medium">
                  2. Choose <strong>Install Hyderabad Tours Club</strong> / <strong>Add to Home screen</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full h-10 rounded-[12px] bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13px] font-semibold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
