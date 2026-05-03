'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Entity, History } from '@/types';
import { categoriesApi } from '@/lib/endpoints/categories';
import { entitiesApi } from '@/lib/endpoints/entities';
import { historyApi } from '@/lib/endpoints/history';
import { transformCategory, transformEntity } from '@/lib/api';
import { getNotifications, NotificationItem } from '@/lib/notification-ui';
import { historyApi as historyEndpoint } from '@/lib/endpoints/history';
import Sidebar from '@/components/sidebar/Sidebar';
import { Bell, Check, CheckCheck, Clock, AlertTriangle, X } from 'lucide-react';

export default function NotificationsPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<{ id: string; name: string; icon: string }[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [history, setHistory] = useState<History[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [activeRoute, setActiveRoute] = useState('/notifications');
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cats, ents, hist] = await Promise.all([
          categoriesApi.getAll(),
          entitiesApi.getAll(),
          historyApi.getAll(),
        ]);
        if (!cancelled) {
          setCategories(cats.map(transformCategory));
          setEntities(ents.map(transformEntity));
          setHistory(hist);
        }
      } catch (e) {
        console.error('Failed to load data:', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const allBlocks = useMemo(() => {
    return entities.flatMap(e => e.blocks || []);
  }, [entities]);

  const notifications = useMemo(() => {
    return getNotifications(allBlocks, history);
  }, [allBlocks, history]);

  const entityNotifications = useMemo(() => {
    if (!selectedEntityId) return notifications;
    return notifications.filter(n => {
      const block = allBlocks.find(b => b.id === n.blockId);
      return block?.entityId === selectedEntityId;
    });
  }, [notifications, selectedEntityId, allBlocks]);

  const notificationCount = useMemo(() => {
    return getNotifications(allBlocks, history).length;
  }, [allBlocks, history]);

  const handleCompleteOne = async (item: NotificationItem) => {
    const block = allBlocks.find(b => b.id === item.blockId);
    if (!block) return;

    const entity = entities.find(e => e.id === block.entityId);

    try {
      await historyEndpoint.completeOne(block, history, entity || null);
      const updatedHistory = await historyApi.getAll();
      setHistory(updatedHistory);
      
      const updatedEntities = await entitiesApi.getAll();
      setEntities(updatedEntities.map(transformEntity));
    } catch (e) {
      console.error('Failed to complete:', e);
    }
  };

  const handleCompleteAll = async (blockId: string) => {
    const block = allBlocks.find(b => b.id === blockId);
    if (!block) return;

    const entity = entities.find(e => e.id === block.entityId);

    try {
      await historyEndpoint.completeAll(block, history, entity || null);
      const updatedHistory = await historyApi.getAll();
      setHistory(updatedHistory);
      
      const updatedEntities = await entitiesApi.getAll();
      setEntities(updatedEntities.map(transformEntity));
    } catch (e) {
      console.error('Failed to complete all:', e);
    }
  };

  const handleNavigateToBlock = (blockId: string) => {
    const block = allBlocks.find(b => b.id === blockId);
    if (block) {
      router.push(`/dashboard?entityId=${block.entityId}&blockId=${blockId}`);
    }
  };

  const handleNavigate = (href: string) => {
    if (href === '/') {
      router.push('/dashboard');
    } else {
      router.push(href);
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return `Hoy ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (days === 1) {
      return `Ayer ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (days < 7) {
      return `Hace ${days} días`;
    } else {
      return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-slate-900">
        <Sidebar
          activeRoute={activeRoute}
          onNavigate={handleNavigate}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          notificationCount={notificationCount}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-500 dark:text-gray-400">Cargando...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        notificationCount={notificationCount}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">Notificaciones</h1>
              {notificationCount > 0 && (
                <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm font-medium rounded-full">
                  {notificationCount} pendiente{notificationCount !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {entities.length > 0 && (
            <div className="mb-4 flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedEntityId(null)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  !selectedEntityId
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                    : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                }`}
              >
                Todas ({notifications.length})
              </button>
              {entities.map(entity => {
                const count = notifications.filter(n => {
                  const block = allBlocks.find(b => b.id === n.blockId);
                  return block?.entityId === entity.id;
                }).length;
                if (count === 0) return null;
                return (
                  <button
                    key={entity.id}
                    onClick={() => setSelectedEntityId(entity.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      selectedEntityId === entity.id
                        ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    {entity.name} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {entityNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
              <Bell className="w-16 h-16 mb-4" />
              <p className="text-lg font-medium">No hay notificaciones pendientes</p>
              <p className="text-sm">Todas las tareas están al día</p>
            </div>
          ) : (
            <div className="space-y-3">
              {entityNotifications.map(item => (
                <div
                  key={item.id}
                  className={`bg-white dark:bg-slate-800 rounded-xl border p-4 transition-all hover:shadow-md ${
                    item.isOverdue
                      ? 'border-amber-200 dark:border-amber-700'
                      : 'border-gray-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {item.isOverdue && (
                          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                        )}
                        <span className={`text-xs font-medium uppercase ${
                          item.type === 'payment'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : item.type === 'reminder'
                            ? 'text-violet-600 dark:text-violet-400'
                            : 'text-indigo-600 dark:text-indigo-400'
                        }`}>
                          {item.type}
                        </span>
                      </div>
                      <h3 className="font-medium text-gray-800 dark:text-white mt-1">{item.title}</h3>
                      <div className="flex items-center gap-1 mt-1 text-sm text-gray-500 dark:text-gray-400">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(item.scheduledDate)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleCompleteOne(item)}
                        className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-600 hover:text-white dark:hover:text-white transition-all"
                        title="Completar una"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleCompleteAll(item.blockId)}
                        className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white transition-all"
                        title="Completar todas"
                      >
                        <CheckCheck className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleNavigateToBlock(item.blockId)}
                        className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-600 hover:text-white dark:hover:bg-gray-500 dark:hover:text-white transition-all"
                        title="Ver bloque"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}