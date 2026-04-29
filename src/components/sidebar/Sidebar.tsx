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
  ChevronRight
} from 'lucide-react';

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
  { label: 'Recordatorios', icon: 'reminders', href: '/reminders' },
  { label: 'Calendario', icon: 'calendar', href: '/calendar' },
  { label: 'Historial', icon: 'history', href: '/history' },
  { label: 'Documentos', icon: 'documents', href: '/documents' },
  { label: 'Ajustes', icon: 'settings', href: '/settings' },
];

const iconMap: Record<string, React.ComponentType<{ className?: string; size?: number }>> = {
  dashboard: DashboardIcon,
  entities: FolderKanban,
  reminders: Bell,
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
}

export default function Sidebar({ activeRoute = '/', onNavigate, collapsed = false, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={`flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ease-smooth ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="p-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
<div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-md">
                <LogoIcon className="w-8 h-8" size={32} />
              </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-lg text-slate-800 tracking-tight">Bucle</span>
              <span className="text-xs text-slate-500">Gestión inteligente</span>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const IconComponent = iconMap[item.icon] || LayoutDashboard;
          const isActive = activeRoute === item.href;

          return (
            <button
              key={item.href}
              onClick={() => onNavigate?.(item.href)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <IconComponent
                className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-500'}`}
                size={20}
              />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100">
        <button
          onClick={onToggleCollapse}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors ${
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
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors mt-1 ${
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