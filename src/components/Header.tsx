import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Language, SiteContent } from '../data/harmonyContent';
import { Logo } from './Logo';

interface HeaderProps {
  activeSection: string;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  content: SiteContent;
  onSelectSection: (sectionId: string) => void;
  onOpenJoinModal: () => void;
}

export function SeedOfLifeMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="45" />
      <circle cx="50" cy="27.5" r="22.5" />
      <circle cx="50" cy="72.5" r="22.5" />
      <circle cx="30.5" cy="38.75" r="22.5" />
      <circle cx="69.5" cy="61.25" r="22.5" />
      <circle cx="69.5" cy="38.75" r="22.5" />
      <circle cx="30.5" cy="61.25" r="22.5" />
    </svg>
  );
}

interface LanguageSwitchProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  ariaLabel: string;
  className?: string;
}

function LanguageSwitch({
  lang,
  onChangeLang,
  ariaLabel,
  className = '',
}: LanguageSwitchProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`font-ui inline-flex items-center p-1 rounded-full bg-[#F2F6F3] border border-[#DCE7DF] shrink-0 ${className}`}
    >
      <button
        type="button"
        aria-pressed={lang === 'uk'}
        onClick={() => onChangeLang('uk')}
        className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold tracking-tight rounded-full transition-all duration-200 ${
          lang === 'uk'
            ? 'bg-[#41B549] text-white shadow-xs'
            : 'text-[#111111] hover:text-[#41B549]'
        }`}
      >
        UA
      </button>
      <span aria-hidden="true" className="text-[#054E2E]/25 text-xs select-none px-0.5">
        |
      </span>
      <button
        type="button"
        aria-pressed={lang === 'en'}
        onClick={() => onChangeLang('en')}
        className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold tracking-tight rounded-full transition-all duration-200 ${
          lang === 'en'
            ? 'bg-[#41B549] text-white shadow-xs'
            : 'text-[#111111] hover:text-[#41B549]'
        }`}
      >
        EN
      </button>
    </div>
  );
}

export function Header({
  activeSection,
  lang,
  onChangeLang,
  content,
  onSelectSection,
  onOpenJoinModal,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (sectionId?: string) => {
    setMobileMenuOpen(false);
    if (typeof sectionId === 'string') {
      onSelectSection(sectionId);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E5ECE7] shadow-[0_6px_24px_-16px_rgba(5,78,46,0.14)]'
          : 'bg-white/95 backdrop-blur-sm border-b border-[#E5ECE7]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 lg:gap-4 h-[4.75rem] sm:h-20">
          {/* Зона 1: Чистий векторний логотип The Harmony Project */}
          <a
            href="#top"
            onClick={() => handleNavClick('')}
            className="inline-flex items-center py-1 shrink-0 bg-transparent group focus-visible:rounded-xl"
            aria-label={content.header.logoAriaLabel}
          >
            <Logo variant="light" />
          </a>

          {/* Зона 2: Однорядкова навігація у вигляді сучасних кнопок-капсул */}
          <nav
            aria-label={content.header.navAriaLabel}
            className="hidden lg:flex items-center gap-1 xl:gap-1.5 font-ui"
          >
            {content.navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`font-ui inline-flex items-center justify-center rounded-full px-2.5 xl:px-3.5 py-2 text-[13.5px] xl:text-[14.5px] font-semibold tracking-tight whitespace-nowrap shrink-0 transition-all duration-200 ${
                    isActive
                      ? 'bg-[#41B549] border border-[#41B549] text-white shadow-sm'
                      : 'bg-[#F2F6F3] border border-[#DCE7DF] text-[#111111] hover:bg-[#E5F2E7] hover:border-[#41B549]/45 hover:-translate-y-0.5'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Зона 3: Єдиний перемикач мов UA | EN + CTA «Долучитися / Join Us» (desktop) + мобільне меню */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <LanguageSwitch
              lang={lang}
              onChangeLang={onChangeLang}
              ariaLabel={content.header.langSwitchAria}
            />

            <button
              type="button"
              onClick={onOpenJoinModal}
              className="hidden lg:inline-flex items-center justify-center font-ui bg-[#41B549] hover:bg-[#35993D] text-white text-[14px] xl:text-[15px] font-semibold tracking-tight px-4 xl:px-5 py-2.5 rounded-full shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              {content.header.joinButton}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={
                mobileMenuOpen
                  ? content.header.closeMenuAria
                  : content.header.openMenuAria
              }
              className="inline-flex lg:hidden items-center justify-center w-11 h-11 rounded-full bg-[#F2F6F3] border border-[#DCE7DF] text-[#111111] hover:bg-[#E5F2E7] hover:border-[#41B549]/45 transition-all duration-200"
            >
              <span
                className={`inline-flex transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileMenuOpen ? 'rotate-90' : 'rotate-0'
                }`}
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Плавне розкриття/згортання мобільного меню через CSS Grid */}
      <div
        id="mobile-navigation"
        aria-hidden={!mobileMenuOpen}
        className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileMenuOpen
            ? 'grid-rows-[1fr] opacity-100 pointer-events-auto'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label={content.header.mobileNavAriaLabel}
            className="font-ui bg-white/98 backdrop-blur-md border-b border-[#E5ECE7] px-4 pt-3 pb-6 shadow-md"
          >
            <div className="flex flex-col space-y-2.5">
              {content.navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                    className={`font-ui flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full text-[15px] font-semibold tracking-tight transition-all duration-200 ${
                      isActive
                        ? 'bg-[#41B549] border border-[#41B549] text-white shadow-sm'
                        : 'bg-[#F2F6F3] border border-[#DCE7DF] text-[#111111] hover:bg-[#E5F2E7] hover:border-[#41B549]/45'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <button
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => {
                  handleNavClick();
                  onOpenJoinModal();
                }}
                className="mt-1 font-ui flex items-center justify-center min-h-[46px] bg-[#41B549] hover:bg-[#35993D] text-white text-[15px] font-semibold tracking-tight px-5 py-2.5 rounded-full shadow-sm transition-all duration-200"
              >
                {content.header.joinButton}
              </button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
