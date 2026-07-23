import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Navbar } from "../../shared/components/Navbar";
import { WelcomeBonusModal } from "../../shared/components/WelcomeBonusModal";
import { api } from "../../shared/api/client";
import { useWallet } from "../../shared/wallet/WalletContext";
import type { GameCatalogEntry } from "../../shared/types";

// Mapeo de estilos dinámicos por juego (Bordes, sombras y fondos al hacer hover)
const GLOW_THEME: Record<
  string,
  { border: string; bg: string; text: string; iconBg: string }
> = {
  DICE: {
    border:
      "group-hover:border-cyan-500/60 group-hover:shadow-[0_0_40px_rgba(34,211,238,0.25)]",
    bg: "group-hover:bg-cyan-500/5",
    text: "group-hover:text-cyan-400 group-hover:[text-shadow:0_0_15px_rgba(34,211,238,0.5)]",
    iconBg:
      "group-hover:bg-cyan-500/20 group-hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]",
  },
  SLOTS: {
    border:
      "group-hover:border-[#FF2FD1]/60 group-hover:shadow-[0_0_40px_rgba(255,47,209,0.25)]",
    bg: "group-hover:bg-[#FF2FD1]/5",
    text: "group-hover:text-[#FF2FD1] group-hover:[text-shadow:0_0_15px_rgba(255,47,209,0.5)]",
    iconBg:
      "group-hover:bg-[#FF2FD1]/20 group-hover:shadow-[0_0_20px_rgba(255,47,209,0.4)]",
  },
  BLACKJACK: {
    border:
      "group-hover:border-yellow-500/60 group-hover:shadow-[0_0_40px_rgba(234,179,8,0.25)]",
    bg: "group-hover:bg-yellow-500/5",
    text: "group-hover:text-yellow-400 group-hover:[text-shadow:0_0_15px_rgba(234,179,8,0.5)]",
    iconBg:
      "group-hover:bg-yellow-500/20 group-hover:shadow-[0_0_20px_rgba(234,179,8,0.4)]",
  },
};

const ICON: Record<string, string> = {
  DICE: "🎲",
  SLOTS: "🎰",
  BLACKJACK: "🃏",
};

interface LobbyNavState {
  justLoggedIn?: boolean;
  justRegistered?: boolean;
  username?: string;
}

export default function Lobby() {
  const [games, setGames] = useState<GameCatalogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { balance } = useWallet();

  const navState = location.state as LobbyNavState | null;
  const [showBonus, setShowBonus] = useState(Boolean(navState?.justRegistered));

  useEffect(() => {
    api
      .listGames()
      .then((res) => setGames(res.games))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (navState?.justLoggedIn || navState?.justRegistered) {
      window.history.replaceState({}, "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0a0a0c] text-white overflow-hidden">
      {/* --- LUCES AMBIENTALES DE FONDO --- */}
      <div className="pointer-events-none absolute -top-40 right-20 h-[500px] w-[500px] rounded-full bg-cyan-600/20 mix-blend-screen blur-[120px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute bottom-0 -left-40 h-[600px] w-[600px] rounded-full bg-[#FF2FD1]/10 mix-blend-screen blur-[150px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>

      <Navbar />

      <main className="vc-animate-fade-in-up relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-12 lg:py-16">
        {/* Cabecera del Lobby */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Lobby de{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-[#FF2FD1]">
              Juegos
            </span>
          </h1>
          <p className="mt-3 text-lg text-gray-400">
            Selecciona tu mesa y que la suerte esté de tu lado.
          </p>
        </div>

        {loading ? (
          /* Esqueletos de carga modernos */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex h-[280px] flex-col justify-between rounded-3xl border border-white/5 bg-white/5 p-6 backdrop-blur-md"
              >
                <div className="h-16 w-16 animate-pulse rounded-2xl bg-white/10"></div>
                <div className="space-y-3">
                  <div className="h-6 w-3/4 animate-pulse rounded-md bg-white/10"></div>
                  <div className="h-4 w-full animate-pulse rounded-md bg-white/10"></div>
                  <div className="h-4 w-5/6 animate-pulse rounded-md bg-white/10"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Grid de Juegos */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((game, i) => {
              const theme = GLOW_THEME[game.code] || GLOW_THEME.DICE; // Fallback por seguridad

              return (
                <button
                  key={game.code}
                  onClick={() => navigate(`/games/${game.slug}`)}
                  style={{ animationDelay: `${i * 100}ms` }}
                  className={`group vc-animate-fade-in-up relative flex min-h-[280px] flex-col items-start justify-between overflow-hidden rounded-3xl border border-white/10 bg-black/40 p-8 text-left backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] ${theme.border} ${theme.bg}`}
                >
                  {/* Patrón sutil en el fondo de la tarjeta */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] opacity-0 transition-opacity duration-500 group-hover:opacity-100"></div>

                  <div className="relative z-10 w-full">
                    {/* Icono con contenedor de cristal */}
                    <div
                      className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-4xl transition-all duration-500 ${theme.iconBg}`}
                    >
                      {ICON[game.code]}
                    </div>

                    {/* Título del Juego */}
                    <h2
                      className={`font-display text-2xl font-bold tracking-wide text-white transition-all duration-300 ${theme.text}`}
                    >
                      {game.name}
                    </h2>

                    {/* Descripción */}
                    <p className="mt-2 text-sm leading-relaxed text-gray-400 transition-colors group-hover:text-gray-300">
                      {game.description}
                    </p>
                  </div>

                  {/* Etiqueta de Apuesta Mínima/Máxima */}
                  <div className="relative z-10 mt-6 flex w-full items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Límites de Mesa
                    </span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-mono font-medium text-gray-300 transition-colors group-hover:bg-white/20 group-hover:text-white">
                      {game.minBet} - {game.maxBet}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>

      {/* --- MODAL DE BONO --- */}
      {showBonus && (
        <div className="relative z-50">
          <WelcomeBonusModal
            username={navState?.username ?? "jugador"}
            bonusAmount={balance ?? 0}
            onClose={() => setShowBonus(false)}
          />
        </div>
      )}
    </div>
  );
}
