import { IconCheck, IconInfo, IconX } from './icons';

export interface ToastData {
  id: number;
  kind: 'ok' | 'bad' | 'info';
  text: string;
}

const STYLES: Record<ToastData['kind'], string> = {
  ok: 'border-good-500/50 bg-[#0f1f18]/95 text-good-300',
  bad: 'border-bad-500/50 bg-[#241416]/95 text-bad-300',
  info: 'border-gold-500/50 bg-[#221c0e]/95 text-gold-300',
};

export function ToastHost({ toast }: { toast: ToastData | null }) {
  if (!toast) return null;
  const Icon = toast.kind === 'ok' ? IconCheck : toast.kind === 'bad' ? IconX : IconInfo;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <div
        key={toast.id}
        role="status"
        className={`toast-enter flex max-w-md items-center gap-2.5 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-xl shadow-black/50 backdrop-blur-sm ${STYLES[toast.kind]}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
