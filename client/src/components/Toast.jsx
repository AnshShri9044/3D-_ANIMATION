import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'error'
      ? AlertCircle
      : Info;

  return (
    <div className={`toast toast-${toast.type || 'info'}`} role="status">
      <Icon size={16} />
      <span>{toast.message}</span>
      <button type="button" className="icon-btn" onClick={onDismiss} aria-label="Close">
        <X size={14} />
      </button>
    </div>
  );
}
