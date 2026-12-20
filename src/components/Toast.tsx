interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm bg-on-background text-surface px-4 py-2.5 rounded-md border border-outline/20 flex items-center gap-3 shadow-sm transition-all duration-panel-toggle ease-panel-toggle"
    >
      <span className="font-body text-label-md">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-surface/70 hover:text-surface text-label-sm ml-1 whitespace-nowrap"
      >
        Dismiss
      </button>
    </div>
  );
}
