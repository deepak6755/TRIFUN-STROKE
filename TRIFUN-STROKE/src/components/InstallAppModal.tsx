import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Smartphone, Download, CheckCircle2, Share, PlusSquare, ArrowUpRight } from 'lucide-react';
import { sound } from '../utils/sound';
import { TrifunStrokeLogo } from './TrifunStrokeLogo';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
  onInstalled: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onInstalled,
}) => {
  if (!isOpen) return null;

  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

  const handleInstallClick = async () => {
    sound.playClick();
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        onInstalled();
        onClose();
      }
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 10 }}
          className="glass-panel glass-card-reflection rounded-3xl max-w-md w-full p-6 border border-white/20 shadow-2xl space-y-5"
          id="install-app-modal"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrifunStrokeLogo size="sm" className="drop-shadow-[0_0_12px_rgba(56,189,248,0.5)]" />
              <div>
                <h3 className="text-lg font-black text-white font-brand">INSTALL TRIFUN STROKE</h3>
                <p className="text-xs text-slate-400 font-medium">Fast, offline-ready & fullscreen experience</p>
              </div>
            </div>
            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Features Checklist */}
          <div className="space-y-2 bg-white/5 p-4 rounded-2xl border border-white/10 text-xs">
            <div className="flex items-center gap-2.5 text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Full Screen gaming without browser address bars</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Tactile vibration & instant sound effects on touch</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Works on iPhone, iPad, Android, Windows & Mac</span>
            </div>
          </div>

          {/* Installation Instructions / Button */}
          {deferredPrompt ? (
            <button
              onClick={handleInstallClick}
              className="w-full btn-3d-sky py-3.5 bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-500 text-slate-950 font-black text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              id="install-prompt-btn"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>Install to Home Screen</span>
            </button>
          ) : isIOS ? (
            <div className="bg-sky-500/10 border border-sky-400/30 rounded-2xl p-4 space-y-2 text-xs text-slate-300">
              <p className="font-bold text-sky-300 flex items-center gap-1.5">
                <Share className="w-4 h-4" /> Install on iOS / Safari:
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                <li>Tap the <strong>Share</strong> button at bottom of Safari.</li>
                <li>Scroll down and tap <strong>"Add to Home Screen"</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-sky-400" />.</li>
                <li>Tap <strong>Add</strong> in the top right corner.</li>
              </ol>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5 text-xs text-slate-300">
              <p className="font-bold text-white flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4 text-sky-400" /> Install on Chrome / Android / Desktop:
              </p>
              <p className="text-slate-400">
                Open browser menu <strong>(⋮)</strong> and select <strong>"Install App"</strong> or <strong>"Add to Home Screen"</strong>.
              </p>
            </div>
          )}

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-full py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Continue in Browser
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
