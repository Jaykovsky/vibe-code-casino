import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../../shared/components/Navbar";
import { api } from "../../shared/api/client";
import { useWallet } from "../../shared/wallet/WalletContext";
import { useSession, signOut } from "../../shared/auth/authClient";
import { useToast } from "../../shared/toast/ToastContext";
import type { HistoryEntry } from "../../shared/types";

interface Stats {
  rounds: number;
  wins: number;
  losses: number;
  netProfit: number;
  totalWagered: number;
}

function computeStats(history: HistoryEntry[]): Stats {
  return history.reduce(
    (acc, h) => {
      acc.rounds += 1;
      if (h.result === "WIN" || h.result === "BLACKJACK") acc.wins += 1;
      if (h.result === "LOSE") acc.losses += 1;
      acc.netProfit += h.profitLoss;
      acc.totalWagered += h.betAmount;
      return acc;
    },
    { rounds: 0, wins: 0, losses: 0, netProfit: 0, totalWagered: 0 },
  );
}

export default function Profile() {
  const { balance, username } = useWallet();
  const { data: session } = useSession();
  const navigate = useNavigate();
  const toast = useToast();

  const [history, setHistory] = useState<HistoryEntry[] | null>(null);

  useEffect(() => {
    api
      .history({ take: 100 })
      .then((res) => setHistory(res.history))
      .catch(() => setHistory([]));
  }, []);

  const stats = history ? computeStats(history) : null;
  const createdAt = (session?.user as { createdAt?: string | Date } | undefined)
    ?.createdAt;
  const memberSince = createdAt
    ? new Date(createdAt).toLocaleDateString("es-CO", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  async function handleLogout() {
    await signOut();
    toast.info("Sesión cerrada. ¡Vuelve pronto!", "Hasta luego");
    navigate("/");
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0a0a0c] text-white overflow-hidden">
      {/* Luces Ambientales */}
      <div className="pointer-events-none absolute -left-20 top-0 h-[500px] w-[500px] rounded-full bg-cyan-600/10 mix-blend-screen blur-[120px]"></div>
      <div className="pointer-events-none absolute right-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-[#FF2FD1]/10 mix-blend-screen blur-[150px]"></div>

      <Navbar />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="mb-8 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Panel de{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-[#FF2FD1]">
            Jugador
          </span>
        </h1>

        {/* Tarjeta Principal del Perfil */}
        <section className="vc-animate-fade-in-up relative mb-10 overflow-hidden rounded-3xl border border-white/10 bg-black/40 p-8 backdrop-blur-xl shadow-[0_0_40px_rgba(0,0,0,0.5)] sm:p-10">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-[#FF2FD1]/5"></div>

          <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
            {/* Avatar con borde de gradiente animado */}
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 via-purple-500 to-[#FF2FD1] p-[2px] shadow-[0_0_30px_rgba(34,211,238,0.3)]">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[#0a0a0c] font-display text-4xl text-white">
                {username ? username.charAt(0).toUpperCase() : "?"}
              </div>
            </div>

            {/* Información del Usuario */}
            <div className="flex-1 text-center sm:text-left">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                {username ?? "Jugador Misterioso"}
              </h2>
              {memberSince && (
                <p className="mt-1 text-sm text-gray-400">
                  Miembro de élite desde el{" "}
                  <span className="text-gray-300">{memberSince}</span>
                </p>
              )}

              <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-green-500/20 bg-green-500/10 px-5 py-2 shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                <span className="text-xl">💎</span>
                <span className="font-mono text-xl font-bold text-green-400">
                  {balance !== null ? balance.toFixed(2) : "..."}
                </span>
                <span className="text-sm font-semibold uppercase tracking-wider text-green-500/70">
                  V-Coins
                </span>
              </div>
            </div>

            {/* Botón Historial (Desktop) */}
            <div className="hidden sm:block">
              <button
                onClick={() => navigate("/history")}
                className="group relative inline-flex items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5 px-6 py-3 font-medium text-white transition-all hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]"
              >
                <span>Ver Historial</span>
                <span className="ml-2 transition-transform group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Sección de Estadísticas */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-gray-200">
            Resumen de Estadísticas
          </h2>
        </div>

        {!stats ? (
          /* Esqueletos de Estadísticas */
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-3xl border border-white/5 bg-white/5 backdrop-blur-md"
              />
            ))}
          </div>
        ) : (
          /* Grid de Estadísticas Reales */
          <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {/* Partidas Jugadas */}
            <div className="vc-animate-fade-in-up flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur-md transition-transform hover:-translate-y-1">
              <span className="mb-2 text-2xl opacity-80">🎲</span>
              <p className="font-display text-3xl font-bold text-white">
                {stats.rounds}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-gray-400">
                Partidas
              </p>
            </div>

            {/* Victorias */}
            <div
              className="vc-animate-fade-in-up flex flex-col items-center justify-center rounded-3xl border border-green-500/20 bg-green-500/5 p-6 text-center backdrop-blur-md transition-transform hover:-translate-y-1"
              style={{ animationDelay: "100ms" }}
            >
              <span className="mb-2 text-2xl opacity-80">🏆</span>
              <p className="font-display text-3xl font-bold text-green-400">
                {stats.wins}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-gray-400">
                Victorias
              </p>
            </div>

            {/* Derrotas */}
            <div
              className="vc-animate-fade-in-up flex flex-col items-center justify-center rounded-3xl border border-red-500/20 bg-red-500/5 p-6 text-center backdrop-blur-md transition-transform hover:-translate-y-1"
              style={{ animationDelay: "200ms" }}
            >
              <span className="mb-2 text-2xl opacity-80">💔</span>
              <p className="font-display text-3xl font-bold text-red-400">
                {stats.losses}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-gray-400">
                Derrotas
              </p>
            </div>

            {/* Balance Neto */}
            <div
              className={`vc-animate-fade-in-up flex flex-col items-center justify-center rounded-3xl border p-6 text-center backdrop-blur-md transition-transform hover:-translate-y-1 ${
                stats.netProfit >= 0
                  ? "border-cyan-500/30 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.1)]"
                  : "border-orange-500/30 bg-orange-500/10 shadow-[0_0_20px_rgba(249,115,22,0.1)]"
              }`}
              style={{ animationDelay: "300ms" }}
            >
              <span className="mb-2 text-2xl opacity-80">
                {stats.netProfit >= 0 ? "📈" : "📉"}
              </span>
              <p
                className={`font-mono text-2xl font-bold sm:text-3xl ${stats.netProfit >= 0 ? "text-cyan-400" : "text-orange-400"}`}
              >
                {stats.netProfit >= 0 ? "+" : ""}
                {stats.netProfit.toFixed(2)}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-gray-400">
                Balance Neto
              </p>
            </div>
          </div>
        )}

        {/* Acciones Inferiores */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() => navigate("/history")}
            className="group flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 py-4 font-medium text-white transition-colors hover:bg-white/10 sm:hidden"
          >
            Ver Historial Completo <span>→</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 py-4 font-medium text-red-400 transition-colors hover:bg-red-500/20 hover:text-red-300 sm:ml-auto sm:w-auto sm:px-8"
          >
            <span>⏻</span> Cerrar Sesión
          </button>
        </div>
      </main>
    </div>
  );
}
