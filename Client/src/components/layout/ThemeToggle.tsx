'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';
import { common } from '@/i18n/ar/common';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const label = theme === 'light' ? common.toDark : common.toLight;

  return (
    <button type="button" onClick={toggleTheme} className="btn btn--icon btn--sm" title={label} aria-label={label}>
      {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
