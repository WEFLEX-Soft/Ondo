import { useToastStore, type ToastType } from '@/stores/toastStore';
import { CheckCircle, XCircle, Info, Loader2, X } from 'lucide-react';

const iconMap: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle size={18} className="text-green-500" />,
  error: <XCircle size={18} className="text-red-500" />,
  info: <Info size={18} className="text-blue-500" />,
  loading: <Loader2 size={18} className="text-orange-500 animate-spin" />,
};

const bgMap: Record<ToastType, string> = {
  success: 'bg-green-50 border-green-200',
  error: 'bg-red-50 border-red-200',
  info: 'bg-blue-50 border-blue-200',
  loading: 'bg-orange-50 border-orange-200',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg min-w-[280px] max-w-[400px] animate-slide-in ${bgMap[t.type]}`}
        >
          {iconMap[t.type]}
          <span className="flex-1 text-sm font-medium text-gray-800">
            {t.message}
          </span>
          {t.type !== 'loading' && (
            <button
              onClick={() => removeToast(t.id)}
              className="p-1 hover:bg-gray-200 rounded transition-colors"
            >
              <X size={14} className="text-gray-500" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
