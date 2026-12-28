import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Calculator,
  Dumbbell,
  Languages,
  LayoutDashboard,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppContext';

const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/learn', labelKey: 'nav.learn', icon: BookOpen },
  { to: '/calculator', labelKey: 'nav.calculator', icon: Calculator },
  { to: '/practice', labelKey: 'nav.practice', icon: Dumbbell },
  { to: '/speed-test', labelKey: 'nav.speedTest', icon: Timer },
  { to: '/progress', labelKey: 'nav.progress', icon: BarChart3 },
];

export const Layout: React.FC = () => {
  const { t, language, setLanguage, theme, toggleTheme, state } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const toggleLanguage = () => setLanguage(language === 'en' ? 'te' : 'en');

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-[#4338CA] text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-base leading-tight truncate">{t('app.shortTitle')}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {t('app.legacyBadge')} · Studio
            </div>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#4338CA]/10 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t(labelKey)}</span>
              {to === '/practice' && state.revisionQueue.length > 0 && (
                <span className="ml-auto inline-flex items-center justify-center px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#F59E0B]/20 text-amber-700 dark:text-amber-300 tabular-nums">
                  {state.revisionQueue.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <button
            type="button"
            onClick={toggleLanguage}
            data-testid="lang-toggle-desktop"
            aria-label={t('language.toggle')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
              {t('language.label')}
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-900/40 text-[#0D9488] dark:text-teal-300">
              {language === 'en' ? 'EN → తె' : 'తె → EN'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            data-testid="theme-toggle-desktop"
            aria-label={t('theme.toggle')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[#4338CA]" aria-hidden="true" />
              )}
              {theme === 'dark' ? t('theme.light') : t('theme.dark')}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#4338CA] text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="font-bold text-sm">{t('app.shortTitle')}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLanguage}
            data-testid="lang-toggle-mobile"
            aria-label={t('language.toggle')}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-[#0D9488] dark:text-teal-300"
          >
            {language === 'en' ? 'తెలుగు' : 'EN'}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            data-testid="theme-toggle-mobile"
            aria-label={t('theme.toggle')}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[#4338CA]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? t('nav.menuClose') : t('nav.menuOpen')}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setMobileOpen(false)} />
          <nav
            aria-label="Mobile navigation"
            className="relative z-50 w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full p-4 space-y-1 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="font-bold">{t('app.title')}</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t('nav.menuClose')}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-[#4338CA]/10 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span>{t(labelKey)}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </main>
        <footer className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span>{t('footer.localOnly')}</span>
            <span>{t('footer.legacyNote')}</span>
          </div>
        </footer>
      </div>
    </div>
  );
};
