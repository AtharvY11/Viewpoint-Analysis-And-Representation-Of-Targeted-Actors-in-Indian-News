import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/logo/Logo';
import { useI18n } from '@/i18n';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { 
  Sun, 
  Moon, 
  Languages, 
  Menu, 
  X, 
  User as UserIcon, 
  Settings, 
  LogOut, 
  History, 
  FileText,
  ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { t, lang, setLang } = useI18n();
  const { theme, toggleTheme } = useThemeStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-paper/95 dark:bg-olive/95 backdrop-blur-md border-b border-olive/15 dark:border-paper/15 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-olive dark:focus-visible:ring-sage rounded-md"
            aria-label="VARTA Home"
          >
            <Logo variant="full" size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-3" aria-label="Main Navigation">
            <Link
              to="/"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive('/')
                  ? 'bg-olive/10 dark:bg-paper/15 text-olive dark:text-paper font-semibold'
                  : 'text-olive/80 dark:text-paper/80 hover:bg-olive/5 dark:hover:bg-paper/10'
              }`}
            >
              {t('nav.home')}
            </Link>

            <Link
              to="/analyze"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                isActive('/analyze')
                  ? 'bg-olive/10 dark:bg-paper/15 text-olive dark:text-paper font-semibold'
                  : 'text-olive/80 dark:text-paper/80 hover:bg-olive/5 dark:hover:bg-paper/10'
              }`}
            >
              <FileText className="w-4 h-4" />
              {t('nav.analysis')}
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/history"
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                    isActive('/history')
                      ? 'bg-olive/10 dark:bg-paper/15 text-olive dark:text-paper font-semibold'
                      : 'text-olive/80 dark:text-paper/80 hover:bg-olive/5 dark:hover:bg-paper/10'
                  }`}
                >
                  <History className="w-4 h-4" />
                  {t('nav.history')}
                </Link>

                <Link
                  to="/profile"
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive('/profile')
                      ? 'bg-olive/10 dark:bg-paper/15 text-olive dark:text-paper font-semibold'
                      : 'text-olive/80 dark:text-paper/80 hover:bg-olive/5 dark:hover:bg-paper/10'
                  }`}
                >
                  {t('nav.profile')}
                </Link>
              </>
            ) : null}
          </nav>

          {/* Right utility buttons: Language Switcher, Theme Toggle, Auth CTA */}
          <div className="hidden md:flex items-center space-x-2">
            
            {/* Language Switcher (English ↔ हिन्दी) */}
            <div className="flex items-center bg-olive/5 dark:bg-paper/10 rounded-lg p-0.5 border border-olive/10 dark:border-paper/10" role="group" aria-label="Select UI Language">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[36px] px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                  lang === 'en'
                    ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                    : 'text-olive/70 dark:text-paper/70 hover:text-olive dark:hover:text-paper'
                }`}
                aria-pressed={lang === 'en'}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`min-h-[36px] px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                  lang === 'hi'
                    ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                    : 'text-olive/70 dark:text-paper/70 hover:text-olive dark:hover:text-paper'
                }`}
                aria-pressed={lang === 'hi'}
              >
                हिन्दी
              </button>
            </div>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-olive/80 dark:text-paper/80 hover:bg-olive/10 dark:hover:bg-paper/10 transition-colors"
              aria-label={theme === 'light' ? t('nav.themeDark') : t('nav.themeLight')}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-sage" />}
            </button>

            {/* Auth CTAs */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="min-h-[44px] flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg border border-olive/20 dark:border-paper/20 hover:bg-olive/5 dark:hover:bg-paper/5 transition-colors"
                  aria-expanded={userDropdownOpen}
                  aria-haspopup="true"
                >
                  <div className="w-7 h-7 rounded-full bg-olive text-paper dark:bg-sage dark:text-olive flex items-center justify-center font-bold text-xs uppercase">
                    {user?.full_name ? user.full_name.slice(0, 2) : 'VA'}
                  </div>
                  <span className="text-xs font-medium max-w-[100px] truncate">{user?.full_name || 'User'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-olive/60 dark:text-paper/60" />
                </button>

                {/* Dropdown */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-paper dark:bg-olive border border-olive/20 dark:border-paper/20 rounded-xl shadow-olive-soft py-1 z-50 animate-in fade-in zoom-in-95">
                    <Link
                      to="/settings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-xs text-olive dark:text-paper hover:bg-olive/10 dark:hover:bg-paper/10"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      {t('nav.settings')}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {t('nav.logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="min-h-[44px] px-3.5 py-2 text-xs font-medium text-olive dark:text-paper hover:bg-olive/5 dark:hover:bg-paper/10 rounded-lg transition-colors flex items-center"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold bg-olive text-paper dark:bg-sage dark:text-olive hover:opacity-90 rounded-lg shadow-sm transition-all flex items-center"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-olive dark:text-paper"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-sage" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-olive dark:text-paper"
              aria-label="Open mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-olive/15 dark:border-paper/15 bg-paper dark:bg-olive px-4 pt-3 pb-6 space-y-4 shadow-xl">
          <nav className="flex flex-col space-y-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg text-base font-medium text-olive dark:text-paper hover:bg-olive/10 dark:hover:bg-paper/10"
            >
              {t('nav.home')}
            </Link>
            <Link
              to="/analyze"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg text-base font-medium text-olive dark:text-paper hover:bg-olive/10 dark:hover:bg-paper/10"
            >
              {t('nav.analysis')}
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/history"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-base font-medium text-olive dark:text-paper hover:bg-olive/10 dark:hover:bg-paper/10"
                >
                  {t('nav.history')}
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-base font-medium text-olive dark:text-paper hover:bg-olive/10 dark:hover:bg-paper/10"
                >
                  {t('nav.profile')}
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-base font-medium text-olive dark:text-paper hover:bg-olive/10 dark:hover:bg-paper/10"
                >
                  {t('nav.settings')}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2.5 text-left text-base font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <div className="pt-2 flex flex-col space-y-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 border border-olive/30 dark:border-paper/30 text-olive dark:text-paper rounded-lg font-medium"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg font-semibold"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </nav>

          {/* Language selector in drawer */}
          <div className="pt-4 border-t border-olive/10 dark:border-paper/10 flex items-center justify-between">
            <span className="text-sm font-medium text-olive/80 dark:text-paper/80 flex items-center gap-1.5">
              <Languages className="w-4 h-4" />
              Language
            </span>
            <div className="flex bg-olive/10 dark:bg-paper/15 rounded-md p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[44px] px-3 py-1 text-xs font-semibold rounded ${
                  lang === 'en' ? 'bg-olive text-paper dark:bg-sage dark:text-olive' : 'text-olive dark:text-paper'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`min-h-[44px] px-3 py-1 text-xs font-semibold rounded ${
                  lang === 'hi' ? 'bg-olive text-paper dark:bg-sage dark:text-olive' : 'text-olive dark:text-paper'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
