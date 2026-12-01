import { useEffect, useRef, useState } from 'react';
import {
  Contrast,
  Link2,
  PauseCircle,
  RotateCcw,
  Type,
  X,
} from 'lucide-react';
import type { SiteContent } from '../data/harmonyContent';

type FontScale = 'normal' | 'large' | 'xlarge';

interface AccessibilitySettings {
  fontScale: FontScale;
  highContrast: boolean;
  readableFont: boolean;
  highlightLinks: boolean;
  reduceMotion: boolean;
}

interface AccessibilityWidgetProps {
  labels: SiteContent['accessibility'];
}

const STORAGE_KEY = 'harmony-a11y-settings-v1';

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontScale: 'normal',
  highContrast: false,
  readableFont: false,
  highlightLinks: false,
  reduceMotion: false,
};

function loadSavedSettings(): AccessibilitySettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    const validScale: FontScale =
      parsed.fontScale === 'large' || parsed.fontScale === 'xlarge'
        ? parsed.fontScale
        : 'normal';

    return {
      fontScale: validScale,
      highContrast: Boolean(parsed.highContrast),
      readableFont: Boolean(parsed.readableFont),
      highlightLinks: Boolean(parsed.highlightLinks),
      reduceMotion: Boolean(parsed.reduceMotion),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function applySettingsToDocument(settings: AccessibilitySettings) {
  const root = document.documentElement;

  root.classList.remove('a11y-font-115', 'a11y-font-130');
  if (settings.fontScale === 'large') {
    root.classList.add('a11y-font-115');
  } else if (settings.fontScale === 'xlarge') {
    root.classList.add('a11y-font-130');
  }

  root.classList.toggle('a11y-high-contrast', settings.highContrast);
  root.classList.toggle('a11y-readable-font', settings.readableFont);
  root.classList.toggle('a11y-highlight-links', settings.highlightLinks);
  root.classList.toggle('a11y-reduce-motion', settings.reduceMotion);
}

/** Іконка універсальної доступності (людина в колі) */
function AccessibilityIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="7.2" r="1.35" fill="currentColor" stroke="none" />
      <path d="M7.5 10.2c1.5.55 3 .8 4.5.8s3-.25 4.5-.8" />
      <path d="M12 11v3.2" />
      <path d="M12 14.2 9.4 18" />
      <path d="M12 14.2 14.6 18" />
    </svg>
  );
}

export function AccessibilityWidget({ labels }: AccessibilityWidgetProps) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() =>
    loadSavedSettings()
  );
  const [isOpen, setIsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const hasActiveSettings =
    settings.fontScale !== 'normal' ||
    settings.highContrast ||
    settings.readableFont ||
    settings.highlightLinks ||
    settings.reduceMotion;

  useEffect(() => {
    applySettingsToDocument(settings);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ігноруємо помилку сховища у середовищах з обмеженнями
    }
  }, [settings]);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isOpen]);

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setAnnouncement(labels.announcements.reset);
  };

  const toggleSetting = (
    key: 'highContrast' | 'readableFont' | 'highlightLinks' | 'reduceMotion',
    label: string
  ) => {
    setSettings((prev) => {
      const nextValue = !prev[key];
      setAnnouncement(
        `${label}: ${
          nextValue ? labels.announcements.enabled : labels.announcements.disabled
        }.`
      );
      return { ...prev, [key]: nextValue };
    });
  };

  const fontScaleOptions: {
    value: FontScale;
    shortTitle: string;
    ariaLabel: string;
    percent: string;
  }[] = [
    { value: 'normal', ...labels.fontScales.normal },
    { value: 'large', ...labels.fontScales.large },
    { value: 'xlarge', ...labels.fontScales.xlarge },
  ];

  const toggleRows: {
    key: 'highContrast' | 'readableFont' | 'highlightLinks' | 'reduceMotion';
    label: string;
    description: string;
    icon: typeof Contrast;
  }[] = [
    {
      key: 'highContrast',
      ...labels.toggles.highContrast,
      icon: Contrast,
    },
    {
      key: 'readableFont',
      ...labels.toggles.readableFont,
      icon: Type,
    },
    {
      key: 'highlightLinks',
      ...labels.toggles.highlightLinks,
      icon: Link2,
    },
    {
      key: 'reduceMotion',
      ...labels.toggles.reduceMotion,
      icon: PauseCircle,
    },
  ];

  return (
    <div className="a11y-widget-root fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Прихований live-регіон для озвучення змін скрінрідером */}
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>

      {/* Панель налаштувань доступності */}
      {isOpen && (
        <div
          ref={panelRef}
          id="accessibility-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="a11y-panel-title"
          className="mb-3 w-[calc(100vw-2.5rem)] max-w-[340px] max-h-[calc(100vh-6.5rem)] overflow-y-auto rounded-3xl bg-white border border-[#DCE7DF] shadow-[0_24px_60px_-18px_rgba(5,78,46,0.28)] text-harmony-ink"
        >
          {/* Шапка панелі */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-r from-[#054E2E] to-[#0D663D] text-white px-5 py-4 rounded-t-3xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <AccessibilityIcon className="w-5 h-5 text-[#86EFAC] shrink-0" />
              <div className="min-w-0">
                <h2
                  id="a11y-panel-title"
                  className="font-ui text-[15px] font-bold leading-tight truncate"
                >
                  {labels.panelTitle}
                </h2>
                <p className="text-[11px] text-white/80 mt-0.5">
                  {labels.panelSubtitle}
                </p>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => {
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label={labels.closeAria}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86EFAC]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Основні налаштування */}
          <div className="p-4 space-y-4">
            {/* Розмір шрифту (3 режими) */}
            <div className="rounded-2xl bg-[#F6F8F7] border border-[#DCE7DF] p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  id="a11y-font-scale-label"
                  className="font-ui text-xs font-bold uppercase tracking-wider text-[#111111]"
                >
                  {labels.fontScaleLabel}
                </span>
                <span className="font-ui text-xs font-semibold text-[#41B549]">
                  {
                    fontScaleOptions.find((opt) => opt.value === settings.fontScale)
                      ?.percent
                  }
                </span>
              </div>

              <div
                role="radiogroup"
                aria-labelledby="a11y-font-scale-label"
                className="grid grid-cols-3 gap-1.5"
              >
                {fontScaleOptions.map((option) => {
                  const selected = settings.fontScale === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={option.ariaLabel}
                      onClick={() => {
                        setSettings((prev) => ({ ...prev, fontScale: option.value }));
                        setAnnouncement(
                          `${labels.announcements.fontScalePrefix}: ${option.ariaLabel}.`
                        );
                      }}
                      className={`font-ui px-2 py-2 rounded-xl text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#41B549] ${
                        selected
                          ? 'bg-[#41B549] text-white shadow-xs'
                          : 'bg-white border border-[#DCE7DF] text-[#111111] hover:bg-[#E5F2E7]'
                      }`}
                    >
                      <span className="block leading-tight">{option.shortTitle}</span>
                      <span
                        className={`block text-[11px] mt-0.5 ${
                          selected ? 'text-white/90' : 'text-[#4A4A4A]'
                        }`}
                      >
                        {option.percent}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Перемикачі режимів доступності */}
            <div className="space-y-2">
              {toggleRows.map(({ key, label, description, icon: Icon }) => {
                const enabled = settings[key];
                return (
                  <button
                    key={key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => toggleSetting(key, label)}
                    className={`w-full text-left flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#41B549] ${
                      enabled
                        ? 'bg-[#EDF7EE] border-[#41B549]/45'
                        : 'bg-white border-[#DCE7DF] hover:bg-[#F6F8F7] hover:border-[#41B549]/35'
                    }`}
                  >
                    <span className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          enabled
                            ? 'bg-[#41B549] text-white'
                            : 'bg-[#EDF7EE] text-[#41B549]'
                        }`}
                        aria-hidden="true"
                      >
                        <Icon className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-ui text-[13px] font-semibold text-[#111111] leading-snug">
                          {label}
                        </span>
                        <span className="block text-[11px] text-[#4A4A4A] leading-snug mt-0.5">
                          {description}
                        </span>
                      </span>
                    </span>

                    {/* Візуальний тумблер */}
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ${
                        enabled ? 'bg-[#41B549]' : 'bg-[#054E2E]/20'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Кнопка скидання налаштувань */}
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasActiveSettings}
              className="w-full font-ui inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[#DCE7DF] bg-[#F2F6F3] hover:bg-[#E5F2E7] text-[#111111] text-xs font-semibold transition-colors disabled:opacity-45 disabled:pointer-events-none focus-visible:ring-2 focus-visible:ring-[#41B549]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.resetButton}</span>
            </button>
          </div>
        </div>
      )}

      {/* Плаваюча кругла кнопка доступності з підказкою при наведенні */}
      <div className="relative group">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#054E2E] text-white font-ui text-xs font-semibold px-3.5 py-2 shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-200"
        >
          {labels.buttonLabel}
        </span>

        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="accessibility-panel"
          aria-label={labels.buttonLabel}
          title={labels.buttonLabel}
          className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#054E2E] hover:bg-[#41B549] text-white shadow-lg flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#41B549] focus-visible:ring-offset-2"
        >
          <AccessibilityIcon className="w-7 h-7" />
          {hasActiveSettings && (
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#41B549] ring-2 ring-white"
            />
          )}
        </button>
      </div>
    </div>
  );
}
