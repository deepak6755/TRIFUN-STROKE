import React from 'react';
import { Palette, Check, X, Sparkles, Sun, Moon, Layers } from 'lucide-react';
import { ThemeId, ThemeOption } from '../types';
import { sound } from '../utils/sound';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'glass',
    name: 'Crystal Glass (Transparent)',
    category: 'dark',
    previewColors: ['rgba(255,255,255,0.2)', '#38bdf8', '#818cf8'],
    description: 'Ultra-transparent frosted glass with specular reflections & see-through 3D particles.'
  },
  {
    id: 'midnight',
    name: 'Midnight Cyan',
    category: 'dark',
    previewColors: ['#020617', '#38bdf8', '#0f172a'],
    description: 'Deep obsidian backdrop with electric sky cyan highlights & soft grid.'
  },
  {
    id: 'synthwave',
    name: 'Neon Synthwave',
    category: 'dark',
    previewColors: ['#0f051d', '#f43f5e', '#d946ef'],
    description: 'Retro arcade aesthetic with neon fuchsia, purple glow & cyber violet.'
  },
  {
    id: 'emerald',
    name: 'Emerald Matrix',
    category: 'dark',
    previewColors: ['#021811', '#10b981', '#064e3b'],
    description: 'High-tech terminal dark vibe with luminous mint & emerald accents.'
  },
  {
    id: 'sunset',
    name: 'Solar Sunset',
    category: 'dark',
    previewColors: ['#180802', '#f97316', '#eab308'],
    description: 'Rich volcanic charcoal with blazing orange & solar gold highlights.'
  },
  {
    id: 'light',
    name: 'Classic Clean Light',
    category: 'light',
    previewColors: ['#f8fafc', '#2563eb', '#ffffff'],
    description: 'Crisp bright ivory theme with sharp slate typography and royal blue.'
  }
];

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  onSelectTheme,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
      <div
        className="glass-panel glass-card-reflection rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-white/20 text-slate-100"
        id="theme-modal"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-500/20 text-sky-300 border border-sky-400/30 rounded-xl shadow-xs">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Visual Themes & Styles</h3>
              <p className="text-xs text-slate-300">Select transparent glass or dark/light aesthetic</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer transition-colors"
            id="close-theme-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-5 max-h-[60vh] overflow-y-auto pr-1">
          {THEME_OPTIONS.map((theme) => {
            const isSelected = currentTheme === theme.id;
            return (
              <button
                key={theme.id}
                onClick={() => {
                  sound.playClick();
                  onSelectTheme(theme.id);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 relative ${
                  isSelected
                    ? 'btn-3d-sky border-sky-400 bg-sky-500/20 ring-2 ring-sky-400 text-white font-bold shadow-[0_0_20px_rgba(56,189,248,0.3)]'
                    : 'cell-3d border-white/10 hover:border-white/20 bg-black/30 hover:bg-black/50 text-slate-300'
                }`}
                id={`theme-btn-${theme.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {theme.id === 'glass' ? (
                      <Layers className="w-4 h-4 text-sky-400" />
                    ) : theme.category === 'light' ? (
                      <Sun className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Moon className="w-4 h-4 text-sky-400" />
                    )}
                    <span className="text-xs font-black text-white">{theme.name}</span>
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shadow-xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">
                  {theme.description}
                </p>

                {/* Color swatches */}
                <div className="flex items-center gap-1.5 pt-1">
                  {theme.previewColors.map((col, idx) => (
                    <div
                      key={idx}
                      className="w-5 h-5 rounded-full border border-white/20 shadow-xs"
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-white/10">
          <button
            onClick={onClose}
            className="btn-3d-sky px-5 py-2 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 text-xs font-black rounded-xl cursor-pointer"
            id="done-theme-btn"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
