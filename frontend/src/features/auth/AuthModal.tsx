import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerPlayer, loginPlayer, useSession } from "../../shared/auth/authClient";
import { useToast } from "../../shared/toast/ToastContext";

type Mode = "login" | "register";

interface AuthModalProps {
  mode: Mode;
  onClose: () => void;
  onSwitchMode: (mode: Mode) => void;
}

export function AuthModal({ mode, onClose, onSwitchMode }: AuthModalProps) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const toast = useToast();
  const { refetch: refetchSession } = useSession();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Variables de diseño dinámico según el modo
  const themeColorText = isRegister ? "text-[#FF2FD1]" : "text-cyan-400";
  const themeGlow = isRegister
    ? "shadow-[0_0_40px_rgba(255,47,209,0.2)] border-[#FF2FD1]/30"
    : "shadow-[0_0_40px_rgba(34,211,238,0.2)] border-cyan-500/30";
  const inputFocus = isRegister
    ? "focus:border-[#FF2FD1] focus:ring-[#FF2FD1]/20 focus:bg-[#FF2FD1]/5"
    : "focus:border-cyan-400 focus:ring-cyan-400/20 focus:bg-cyan-400/5";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await registerPlayer({
          username,
          password,
          birthDate: birthDate || undefined,
        });
        // better-auth propagates the new session to the reactive session
        // store a few ms after this resolves; without waiting for it here,
        // <PrivateRoute> would still see "logged out" and bounce us back.
        await refetchSession();
        toast.success(
          `Tu cuenta "${username}" fue creada correctamente.`,
          "¡Registro exitoso!",
        );
        onClose();
        navigate("/lobby", { state: { justRegistered: true, username } });
      } else {
        await loginPlayer({ username, password });
        await refetchSession();
        toast.success(
          `¡Qué bueno verte de nuevo, ${username}!`,
          "Sesión iniciada",
        );
        onClose();
        navigate("/lobby", { state: { justLoggedIn: true, username } });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Ocurrió un error inesperado.";
      setError(message);
      toast.error(
        message,
        isRegister ? "No se pudo registrar" : "No se pudo iniciar sesión",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="vc-animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#0a0a0c]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className={`vc-animate-scale-in relative w-full max-w-md overflow-hidden rounded-3xl border bg-black/60 p-8 backdrop-blur-xl transition-all duration-500 ${themeGlow}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Luz de fondo decorativa */}
        <div
          className={`absolute -top-20 -right-20 h-40 w-40 rounded-full opacity-20 blur-[50px] ${isRegister ? "bg-[#FF2FD1]" : "bg-cyan-500"}`}
        ></div>

        <h2
          className={`mb-6 text-center font-display text-3xl font-bold tracking-wide ${themeColorText} ${isRegister ? "[text-shadow:0_0_15px_rgba(255,47,209,0.5)]" : "[text-shadow:0_0_15px_rgba(34,211,238,0.5)]"}`}
        >
          {isRegister ? "Crear Cuenta" : "Iniciar Sesión"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="relative z-10 flex flex-col gap-4"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">
              Nombre de Usuario
            </label>
            <input
              type="text"
              className={`w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-all focus:ring-2 ${inputFocus}`}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Jugador123"
              required
              autoFocus
              minLength={3}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">
              Contraseña
            </label>
            <input
              type="password"
              className={`w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-all focus:ring-2 ${inputFocus}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          {isRegister && (
            <>
              <div className="vc-animate-fade-in-up">
                <label className="mb-1.5 block text-sm font-medium text-gray-300">
                  Confirmar Contraseña
                </label>
                <input
                  type="password"
                  className={`w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition-all focus:ring-2 ${inputFocus}`}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
              <div className="vc-animate-fade-in-up">
                <label className="mb-1.5 block text-sm font-medium text-gray-300">
                  Fecha de nacimiento
                </label>
                <input
                  type="date"
                  className={`w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition-all focus:ring-2 ${inputFocus}`}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                />
              </div>
            </>
          )}

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-center text-sm font-medium text-red-400">
              ⚠️ {error}
            </div>
          )}

          {isRegister && (
            <p className="mt-1 text-center text-xs text-gray-500">
              🔞 Plataforma recreativa para mayores de 18 años. No se opera con
              dinero real.
            </p>
          )}

          <div className="mt-4 flex flex-col gap-3">
            <button
              type="submit"
              className={`w-full rounded-full px-4 py-3.5 font-bold text-white transition-all duration-300 hover:-translate-y-0.5 ${
                isRegister
                  ? "bg-[#FF2FD1] shadow-[0_0_15px_rgba(255,47,209,0.3)] hover:shadow-[0_0_25px_rgba(255,47,209,0.6)]"
                  : "bg-cyan-500 text-black shadow-[0_0_15px_rgba(34,211,238,0.3)] hover:shadow-[0_0_25px_rgba(34,211,238,0.6)]"
              } disabled:opacity-50 disabled:hover:translate-y-0`}
              disabled={submitting}
            >
              {submitting
                ? "Cargando..."
                : isRegister
                  ? "Crear Cuenta"
                  : "Entrar al Casino"}
            </button>

            <button
              type="button"
              className="w-full rounded-full border border-white/10 bg-transparent px-4 py-3 font-semibold text-gray-400 transition-all hover:bg-white/5 hover:text-white"
              onClick={onClose}
            >
              Cancelar
            </button>
          </div>
        </form>

        <div className="relative z-10 mt-6 border-t border-white/10 pt-6 text-center">
          <p className="text-sm text-gray-400">
            {isRegister ? "¿Ya tienes una cuenta? " : "¿Nuevo en Vibe Coders? "}
            <button
              type="button"
              className={`font-bold transition-all hover:scale-105 ${
                isRegister
                  ? "text-cyan-400 hover:text-cyan-300"
                  : "text-[#FF2FD1] hover:text-fuchsia-400"
              }`}
              onClick={() => onSwitchMode(isRegister ? "login" : "register")}
            >
              {isRegister ? "Inicia sesión aquí" : "Crea tu cuenta gratis"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
