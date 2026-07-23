import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSession, signOut } from "../auth/authClient";
import { useWallet } from "../wallet/WalletContext";
import { useToast } from "../toast/ToastContext";

interface NavbarProps {
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
}

export function Navbar({ onLoginClick, onRegisterClick }: NavbarProps) {
  const { data: session } = useSession();
  const { balance } = useWallet();
  const navigate = useNavigate();
  const toast = useToast();

  const prevBalance = useRef<number | null>(null);
  const [flash, setFlash] = useState<"green" | "red" | null>(null);

  useEffect(() => {
    if (balance === null) return;
    if (prevBalance.current !== null && balance !== prevBalance.current) {
      setFlash(balance > prevBalance.current ? "green" : "red");
      const id = setTimeout(() => setFlash(null), 900);
      prevBalance.current = balance;
      return () => clearTimeout(id);
    }
    prevBalance.current = balance;
  }, [balance]);

  async function handleLogout() {
    await signOut();
    toast.info("Sesión cerrada. ¡Vuelve pronto!", "Hasta luego");
    navigate("/");
  }

  return (
    <nav className="vc-animate-fade-in-up sticky top-0 z-50 w-full border-b border-white/5 bg-[#0a0a0c]/70 px-4 py-3 backdrop-blur-xl sm:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* --- LOGO Y MARCA --- */}
        <div
          className="group flex cursor-pointer items-center gap-2 font-display text-xl font-bold tracking-wide transition-all hover:scale-105"
          onClick={() => navigate(session ? "/lobby" : "/")}
        >
          <span className="text-2xl transition-transform group-hover:-rotate-12 group-hover:scale-110">
            🚀
          </span>
          <span className="text-white">
            Vibe{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF2FD1] to-purple-500 [text-shadow:0_0_15px_rgba(255,47,209,0.4)]">
              Coders
            </span>
          </span>
        </div>

        {/* --- CONTROLES DE USUARIO --- */}
        {session ? (
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Indicador de Balance Mejorado */}
            <div
              className={`flex items-center gap-2 rounded-full border bg-black/50 px-3 py-1.5 backdrop-blur-md transition-all duration-300 sm:px-4 ${
                flash === "green"
                  ? "border-green-500 bg-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.4)]"
                  : flash === "red"
                    ? "border-red-500 bg-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                    : "border-white/10 hover:border-white/20"
              }`}
            >
              <span className="text-lg">💰</span>
              <span className="font-mono font-bold text-green-400 [text-shadow:0_0_10px_rgba(34,197,94,0.3)]">
                {balance !== null ? balance.toFixed(2) : "..."}
              </span>
              <span className="hidden text-xs font-semibold text-gray-400 sm:inline-block">
                V-Coins
              </span>
            </div>

            {/* Botón de Perfil */}
            <button
              className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all hover:border-cyan-500 hover:bg-cyan-500/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]"
              title="Mi perfil"
              onClick={() => navigate("/profile")}
            >
              <span className="text-lg transition-transform group-hover:scale-110">
                👤
              </span>
            </button>

            {/* Botón de Salida */}
            <button
              className="hidden rounded-full px-4 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white sm:block"
              onClick={handleLogout}
            >
              Salir
            </button>

            {/* Botón de Salida (Móvil) */}
            <button
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-400 transition-all hover:border-red-500 hover:bg-red-500/10 hover:text-red-400 sm:hidden"
              title="Cerrar sesión"
              onClick={handleLogout}
            >
              <span className="text-sm">❌</span>
            </button>
          </div>
        ) : (
          /* --- BOTONES DE AUTENTICACIÓN --- */
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              className="rounded-full border border-cyan-500 bg-transparent px-4 py-2 text-sm font-bold text-cyan-400 transition-all hover:bg-cyan-500 hover:text-black hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] sm:px-6"
              onClick={onLoginClick}
            >
              Iniciar sesión
            </button>
            <button
              className="hidden rounded-full bg-[#FF2FD1] px-6 py-2 text-sm font-bold text-white shadow-[0_0_15px_rgba(255,47,209,0.3)] transition-all hover:scale-105 hover:shadow-[0_0_25px_rgba(255,47,209,0.6)] sm:block"
              onClick={onRegisterClick}
            >
              Registrarme
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
