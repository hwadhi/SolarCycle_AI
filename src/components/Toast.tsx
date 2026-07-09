import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

// Global hook/state listener style implementation for Toast
let toastListeners: Array<(toasts: ToastItem[]) => void> = [];
let toastsList: ToastItem[] = [];

export function showToast(message: string, type: ToastType = 'success') {
  const id = Math.random().toString(36).substring(2, 9);
  const newToast = { id, message, type };
  toastsList = [...toastsList, newToast];
  toastListeners.forEach(listener => listener(toastsList));

  // Auto remove
  setTimeout(() => {
    toastsList = toastsList.filter(t => t.id !== id);
    toastListeners.forEach(listener => listener(toastsList));
  }, 4000);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handler = (newToasts: ToastItem[]) => setToasts(newToasts);
    toastListeners.push(handler);
    return () => {
      toastListeners = toastListeners.filter(l => l !== handler);
    };
  }, []);

  const removeToast = (id: string) => {
    toastsList = toastsList.filter(t => t.id !== id);
    setToasts(toastsList);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full">
      <AnimatePresence>
        {toasts.map(toast => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-emerald-500/95 border-emerald-400 text-white'
                : toast.type === 'error'
                  ? 'bg-rose-500/95 border-rose-400 text-white'
                  : 'bg-zinc-900/95 border-zinc-700 text-zinc-100'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-white" />}
              {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-white" />}
              {toast.type === 'info' && <Info className="w-5 h-5 text-sky-400" />}
            </div>
            
            <div className="flex-1 text-sm font-medium pr-1">
              {toast.message}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="shrink-0 p-0.5 hover:bg-white/20 rounded transition text-white/80"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
export default showToast;
