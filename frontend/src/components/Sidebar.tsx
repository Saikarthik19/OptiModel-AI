import React, { useState, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  FlaskConical,
  Cpu,
  Coins,
  CreditCard,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Globe,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useLanguage, LANGUAGES, LanguageCode } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/chat', labelKey: 'nav.chat', icon: MessageSquare },
  { to: '/rag', labelKey: 'nav.rag', icon: FileText },
  { to: '/evaluation', labelKey: 'nav.evaluation', icon: FlaskConical },
  { to: '/ai-operations', labelKey: 'nav.aiOperations', icon: Cpu },
  { to: '/cost-tracking', labelKey: 'nav.costTracking', icon: Coins },
  { to: '/billing', labelKey: 'nav.billing', icon: CreditCard },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = () => {
  const auth = useContext(AuthContext);
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    auth?.logout();
    navigate('/login');
  };

  return (
    <aside
      className={`relative flex flex-col bg-white border-r border-zinc-200 transition-all duration-300 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-zinc-200">
        <BrandLogo size="md" showText={!collapsed} subtitle={t('brand.tagline')} />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-zinc-500 hover:text-zinc-900 p-1.5 rounded-lg hover:bg-zinc-100 transition"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const label = t(item.labelKey);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition group relative ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 border border-transparent'
                }`
              }
              title={collapsed ? label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2.5 py-1 bg-zinc-900 text-white text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 pointer-events-none transition whitespace-nowrap z-50">
                  {label}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Language Switcher */}
      <div className="px-3 pb-2">
        {!collapsed ? (
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-zinc-50 border border-zinc-200">
            <Globe className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="text-[11px] text-zinc-500 shrink-0">{t('nav.language')}:</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              aria-label={t('nav.language')}
              className="flex-1 bg-transparent text-xs text-zinc-900 font-medium focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-white text-zinc-900">
                  {lang.nativeLabel}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <button
            onClick={() => {
              const idx = LANGUAGES.findIndex((l) => l.code === language);
              const next = LANGUAGES[(idx + 1) % LANGUAGES.length];
              setLanguage(next.code);
            }}
            className="w-full flex justify-center p-2 text-emerald-700 hover:bg-zinc-100 rounded-xl transition"
            title={`${t('nav.language')}: ${LANGUAGES.find((l) => l.code === language)?.nativeLabel}`}
          >
            <Globe className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* User Profile & Logout */}
      <div className="p-3 border-t border-zinc-200 bg-zinc-50/70">
        {!collapsed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 px-2 py-1">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold text-xs">
                {auth?.user?.name ? auth.user.name[0].toUpperCase() : 'U'}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-zinc-900 truncate">
                  {auth?.user?.name || 'Administrator'}
                </div>
                <div className="text-[11px] text-zinc-500 truncate">{auth?.user?.email}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-rose-700 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 hover:border-rose-600 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('nav.signOut')}</span>
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full flex justify-center p-2.5 text-rose-700 hover:text-white hover:bg-rose-600 rounded-xl transition"
            title={t('nav.signOut')}
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
