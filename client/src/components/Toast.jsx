/* eslint-disable react-refresh/only-export-components */

import { useState, useCallback } from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';

export function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return { toasts, addToast };
}

const ICONS = { success: CheckCircle2, error: XCircle, info: Info };
const COLORS = {
  success: 'border-l-green-500 bg-white',
  error: 'border-l-red-500 bg-white',
  info: 'border-l-blue-500 bg-white',
};

export function ToastContainer({ toasts }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map(t => {
        const Icon = ICONS[t.type] || ICONS.info;
        return (
          <div key={t.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border-l-4 max-w-xs text-sm text-gray-800 font-medium toast-in ${COLORS[t.type] || COLORS.info}`}>
            <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            <span>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
