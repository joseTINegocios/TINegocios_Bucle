'use client';

import { ThemeProvider } from '@/lib/theme-provider';
import { requestNotificationPermission } from '@/lib/notifications';
import { useEffect } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  return <ThemeProvider>{children}</ThemeProvider>;
}