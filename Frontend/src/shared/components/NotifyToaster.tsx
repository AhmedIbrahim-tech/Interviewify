'use client';

import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { Toaster } from 'sonner';
import { useTheme } from '@/shared/components/ThemeProvider';

/**
 * Renders the app toast container. Theme and colors are aligned via globals.css and kit.css.
 * Must be inside ThemeProvider.
 */
export function NotifyToaster() {
  const { theme } = useTheme();

  return (
    <Toaster
      theme={theme}
      position="bottom-left"
      dir="rtl"
      containerAriaLabel="الإشعارات"
      toastOptions={{ closeButtonAriaLabel: "إغلاق" }}
      icons={{
        success: <CheckCircle2 size={18} aria-hidden />,
        error: <AlertOctagon size={18} aria-hidden />,
        warning: <AlertTriangle size={18} aria-hidden />,
        info: <Info size={18} aria-hidden />,
      }}
      expand={false}
      richColors={false}
      closeButton
      duration={4500}
    />
  );
}
