import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ToastType = "success" | "error" | "info" | "bonus";

interface Toast {
  id: number;
  type: ToastType;
  title?: string;
  message: string;
  leaving: boolean;
}

interface ToastContextValue {
  notify: (type: ToastType, message: string, title?: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  bonus: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const ICON: Record<ToastType, string> = {
  success: "✅",
  error: "⚠️",
  info: "ℹ️",
  bonus: "🎁",
};

// Estilos de contenedores: Bordes, fondos tintados y brillos de neón
const STYLE: Record<ToastType, string> = {
  success:
    "border-green-500/40 bg-green-500/10 shadow-[0_0_20px_rgba(34,197,94,0.2)]",
  error:
    "border-red-500/40 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.2)]",
  info: "border-cyan-500/40 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.2)]",
  bonus:
    "border-[#FF2FD1]/40 bg-[#FF2FD1]/10 shadow-[0_0_20px_rgba(255,47,209,0.2)]",
};

// Colores de los títulos para que resalten según su tipo
const TITLE_COLOR: Record<ToastType, string> = {
  success: "text-green-400 [text-shadow:0_0_10px_rgba(34,197,94,0.3)]",
  error: "text-red-400 [text-shadow:0_0_10px_rgba(239,68,68,0.3)]",
  info: "text-cyan-400 [text-shadow:0_0_10px_rgba(34,211,238,0.3)]",
  bonus: "text-[#FF2FD1] [text-shadow:0_0_10px_rgba(255,47,209,0.3)]",
};

const DURATION_MS = 3800;
const EXIT_MS = 250;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const remove = useCallback((id: number) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, EXIT_MS);
  }, []);

  const notify = useCallback(
    (type: ToastType, message: string, title?: string) => {
      const id = ++idRef.current;
      setToasts((prev) => [
        ...prev,
        { id, type, message, title, leaving: false },
      ]);
      setTimeout(() => remove(id), DURATION_MS);
    },
    [remove],
  );

  const value: ToastContextValue = {
    notify,
    success: (message, title) => notify("success", message, title),
    error: (message, title) => notify("error", message, title),
    info: (message, title) => notify("info", message, title),
    bonus: (message, title) => notify("bonus", message, title),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Ajuste de 'top-20' y 'sm:top-24' para no pisar el Navbar sticky */}
      <div className="pointer-events-none fixed inset-x-4 top-20 z-[100] flex flex-col items-end gap-3 sm:inset-x-auto sm:right-6 sm:top-24">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto relative flex w-full max-w-sm items-start gap-4 overflow-hidden rounded-2xl border bg-[#0a0a0c]/80 p-4 backdrop-blur-xl transition-all duration-300 ${
              STYLE[t.type]
            } ${t.leaving ? "vc-animate-toast-out opacity-0" : "vc-animate-toast-in opacity-100"}`}
          >
            {/* Decoración de luz lateral */}
            <div
              className={`absolute left-0 top-0 h-full w-1 ${STYLE[t.type].split(" ")[0].replace("border", "bg")}`}
            ></div>

            {/* Icono con fondo */}
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-black/40 text-xl shadow-inner">
              {ICON[t.type]}
            </div>

            {/* Contenido de la notificación */}
            <div className="flex-1 pt-0.5">
              {t.title && (
                <p
                  className={`mb-1 font-display text-sm font-bold uppercase tracking-wider ${TITLE_COLOR[t.type]}`}
                >
                  {t.title}
                </p>
              )}
              <p className="text-sm font-medium leading-snug text-gray-200">
                {t.message}
              </p>
            </div>

            {/* Botón de cerrar moderno */}
            <button
              className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-white/5 text-xs text-gray-400 transition-all hover:bg-white/20 hover:text-white"
              onClick={() => remove(t.id)}
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}
