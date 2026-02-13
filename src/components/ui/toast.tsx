/**
 * Toast — Notification toast system
 */

'use client';

import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { cn } from '@/lib/utils';
import type { Toast as ToastType } from '@/lib/types';

const ToastContext = createContext<{
  addToast: (toast: Omit<ToastType, 'id'>) => void;
}>({ addToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

const TOAST_STYLES = {
  success: 'border-green-400/30 bg-green-400/10',
  error: 'border-red-400/30 bg-red-400/10',
  info: 'border-amber/30 bg-amber/10',
  warning: 'border-orange/30 bg-orange/10',
};

const TOAST_ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastType[]>([]);

  const addToast = useCallback((toast: Omit<ToastType, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, toast.duration || 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={cn(
              'px-4 py-3 rounded-lg border shadow-lg animate-slide-up text-sm',
              TOAST_STYLES[toast.type]
            )}
          >
            <div className="flex items-start gap-2">
              <span className="shrink-0">{TOAST_ICONS[toast.type]}</span>
              <div>
                <p className="font-medium text-text-primary">{toast.title}</p>
                {toast.message && <p className="text-xs text-text-secondary mt-0.5">{toast.message}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
