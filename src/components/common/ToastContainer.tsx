import React from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useAppContext } from "../../context/AppContext";

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAppContext();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824] text-[#052B1C] dark:text-white px-4 py-3 shadow-lg"
        >
          {toast.type === "success" && (
            <CheckCircle2 className="w-4 h-4 text-[#10B981] dark:text-[#A3E635] shrink-0 mt-0.5" />
          )}
          {toast.type === "error" && (
            <XCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
          )}
          {toast.type === "info" && (
            <Info className="w-4 h-4 text-[#10B981] dark:text-[#FDE047] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold">{toast.title}</p>
            {toast.message && (
              <p className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-0.5 break-words">
                {toast.message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-slate-700 dark:text-[#A7C4B4] dark:hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
