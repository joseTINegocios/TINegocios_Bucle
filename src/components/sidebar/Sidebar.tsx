'use client';

import { NavItem } from '@/types';
import Image from 'next/image';
import {
  LayoutDashboard,
  FolderKanban,
  Bell,
  Calendar,
  History,
  FileText,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  BellRing
} from 'lucide-react';
import { useTheme } from '@/lib/theme-provider';

const LogoIcon = ({ className, size = 20 }: { className?: string; size?: number }) => (
  <div className={className} style={{ width: size, height: size, position: 'relative' }}>
    <Image
      src="/android-chrome-512x512.png"
      alt="Logo"
      width={size}
      height={size}
      style={{ objectFit: 'contain' }}
    />
  </div>
);

const DashboardIcon = ({ className, size = 20 }: { className?: string; size?: number }) => (
  <LayoutDashboard className={className} size={size} />
);

const navItems: NavItem[] = [
  { label: 'Panel', icon: 'dashboard', href: '/' },
  { label: 'Entidades', icon: 'entities', href: '/entities' },
  { label: 'Notificaciones', icon: 'notifications', href: '/notifications' },
  { label: 'Calendario', icon: 'calendar', href: '/calendar' },
  { label: 'Historial', icon: 'history', href: '/history' },
  { label: 'Documentos', icon: 'documents', href: '/documents' },
  { label: 'Ajustes', icon: 'settings', href: '/settings' },
];

const iconMap: Record<string, React.ComponentType<{ className?: string; size?: number }>> = {
  dashboard: DashboardIcon,
  entities: FolderKanban,
  notifications: BellRing,
  calendar: Calendar,
  history: History,
  documents: FileText,
  settings: Settings,
};

interface SidebarProps {
  activeRoute?: string;
  onNavigate?: (href: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  notificationCount?: number;
}

export default function Sidebar({ activeRoute = '/', onNavigate, collapsed = false, onToggleCollapse, notificationCount }: SidebarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside
      className={`flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 transition-all duration-300 ease-smooth ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="p-5 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-md">
            <LogoIcon className="w-8 h-8" size={32} />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-lg text-slate-800 dark:text-white tracking-tight">Bucle</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Gestión inteligente</span>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const IconComponent = iconMap[item.icon] || LayoutDashboard;
          const isActive = activeRoute === item.href;
          const showBadge = item.icon === 'notifications' && notificationCount && notificationCount > 0;

          return (
            <button
              key={item.href}
              onClick={() => onNavigate?.(item.href)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <div className="relative">
                <IconComponent
                  className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
                  size={20}
                />
                {showBadge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </div>
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 dark:border-slate-700">
        <button
          onClick={toggleTheme}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5" size={20} />
          ) : (
            <Moon className="w-5 h-5" size={20} />
          )}
          {!collapsed && <span>{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>}
        </button>

        <button
          onClick={onToggleCollapse}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" size={20} />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" size={20} />
              <span>Colapsar</span>
            </>
          )}
        </button>

        <button
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors mt-1 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-5 h-5" size={20} />
          {!collapsed && <span>Salir</span>}
        </button>
      </div>
    </aside>
  );
}