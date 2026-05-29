import { createContext, useContext, useState, useCallback } from "react";
import Icon from "../stitch/Icon";

const ToastContext = createContext();

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 rounded-lg border px-4 py-3 shadow-lg backdrop-blur-sm transition-all ${
              t.type === "success"
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-error/50 bg-error/10 text-error"
            }`}
          >
            <Icon name={t.type === "success" ? "check_circle" : "error"} size={20} />
            <span className="font-body-md">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
