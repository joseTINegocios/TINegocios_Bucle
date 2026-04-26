'use client';

import { NavItem } from '@/types';

const navItems: NavItem[] = [
  { label: 'Panel', icon: '📊', href: '/' },
  { label: 'Entidades', icon: '📁', href: '/entities' },
  { label: 'Recordatorios', icon: '🔔', href: '/reminders' },
  { label: 'Calendario', icon: '📅', href: '/calendar' },
  { label: 'Historial', icon: '📜', href: '/history' },
  { label: 'Documentos', icon: '📄', href: '/documents' },
  { label: 'Ajustes', icon: '⚙️', href: '/settings' },
];

interface SidebarProps {
  activeRoute?: string;
  onNavigate?: (href: string) => void;
  collapsed?: boolean;
}

export default function Sidebar({ activeRoute = '/', onNavigate, collapsed = false }: SidebarProps) {
  return (
    <aside
      className={`flex flex-col bg-white border-r border-gray-200 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
            B
          </div>
          {!collapsed && <span className="font-semibold text-gray-800">Bucle</span>}
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.href}
            onClick={() => onNavigate?.(item.href)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeRoute === item.href
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-200">
        <button
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <span className="text-lg">🚪</span>
          {!collapsed && <span>Salir</span>}
        </button>
      </div>
    </aside>
  );
}