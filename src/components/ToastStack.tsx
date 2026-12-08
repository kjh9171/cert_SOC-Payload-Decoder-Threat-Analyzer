import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ToastMessage, ToastTone } from '../types';

interface ToneStyle {
  container: string;
  icon: LucideIcon;
}

const TONE_STYLES: Record<ToastTone, ToneStyle> = {
  success: {
    container: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
  },
  warning: {
    container: 'border-amber-300 bg-amber-50 text-amber-800',
    icon: AlertTriangle,
  },
  error: {
    container: 'border-rose-300 bg-rose-50 text-rose-800',
    icon: XCircle,
  },
  info: {
    container: 'border-cyan-300 bg-cyan-50 text-cyan-800',
    icon: Info,
  },
};

interface ToastStackProps {
  toasts: ToastMessage[];
}

export function ToastStack({ toasts }: ToastStackProps) {
  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TONE_STYLES[toast.tone];
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium shadow-lg ${style.container}`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{toast.text}</span>
          </div>
        );
      })}
    </div>
  );
}
