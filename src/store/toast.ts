import { create } from 'zustand';

export interface Toast { id: number; message: string; tone: 'ok' | 'error'; }

interface ToastState {
  toasts: Toast[];
  show: (message: string, tone?: Toast['tone']) => void;
  dismiss: (id: number) => void;
}

const LIFETIME_MS = 4000;
let nextId = 0;

export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  show: (message, tone = 'ok') => {
    const id = ++nextId;
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }));
    setTimeout(() => get().dismiss(id), LIFETIME_MS);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
