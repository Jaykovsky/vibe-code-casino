import { useEffect, useState, useCallback } from "react";
import { Navbar } from "../../shared/components/Navbar";
import { api } from "../../shared/api/client";
import { useWallet } from "../../shared/wallet/WalletContext";
import { useToast } from "../../shared/toast/ToastContext";
import type { HistoryEntry, RechargeStatus } from "../../shared/types";

function formatCountdown(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

const RESULT_COLOR: Record<string, string> = {
  WIN: "text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]",
  BLACKJACK: "text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]",
  PUSH: "text-yellow-400",
  LOSE: "text-red-400",
};

const GAME_ICON: Record<string, string> = {
  DICE: "🎲",
  SLOTS: "🎰",
  BLACKJACK: "🃏",
};

export default function History() {
  const { refresh: refreshWallet } = useWallet();
  const toast = useToast();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [recharge, setRecharge] = useState<RechargeStatus | null>(null);
  const [recharging, setRecharging] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const res = await api.history();
      setHistory(res.history);
    } catch (error) {
      toast.error("No se pudo cargar el historial.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadRechargeStatus = useCallback(async () => {
    try {
      setRecharge(await api.rechargeStatus());
    } catch (error) {
      console.error("Error cargando estado de recarga", error);
    }
  }, []);

  useEffect(() => {
    loadHistory();
    loadRechargeStatus();
  }, [loadHistory, loadRechargeStatus]);

  useEffect(() => {
    if (!recharge || recharge.msRemaining <= 0) return;
    const id = setInterval(() => {
      setRecharge((prev) =>
        prev
          ? { ...prev, msRemaining: Math.max(0, prev.msRemaining - 1000) }
          : prev,
      );
    }, 1000);
    return () => clearInterval(id);
  }, [recharge]);

  async function handleRecharge() {
    setRecharging(true);
    try {
      const res = await api.recharge();
      await Promise.all([loadRechargeStatus(), refreshWallet()]);
      toast.success(
        `Tu saldo ahora es ${res.balance.toFixed(2)} V-Coins.`,
        "💰 Recarga aplicada",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo recargar.",
        "Recarga fallida",
      );
    } finally {
      setRecharging(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0a0a0c] text-white overflow-hidden">
      {/* Luz Ambiental de fondo */}
      <div className="pointer-events-none absolute right-0 top-0 h-[600px] w-[600px] rounded-full bg-cyan-600/10 mix-blend-screen blur-[150px]"></div>

      <Navbar />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="mb-8 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Tu{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
            Cuenta
          </span>
        </h1>

        {/* --- PANEL DE RECARGA --- */}
        <section className="vc-animate-fade-in-up relative mb-10 overflow-hidden rounded-3xl border border-cyan-500/30 bg-black/60 p-6 backdrop-blur-xl shadow-[0_0_40px_rgba(34,211,238,0.15)] sm:p-8">
          {/* Brillo interno sutil */}
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent"></div>

          <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-between text-center sm:text-left">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400"></span>
                <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                  Bono Diario
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold">
                Recarga Gratuita
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Obtén V-Coins adicionales cada 24 horas.
              </p>
            </div>

            <div className="flex flex-col items-center sm:items-end">
              <p className="mb-3 font-mono text-3xl font-bold text-green-400 drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                +{recharge?.rechargeAmount ?? "—"}{" "}
                <span className="text-lg">V-Coins</span>
              </p>

              {recharge?.canRecharge ? (
                <button
                  className="group relative overflow-hidden rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 px-8 py-3 font-bold text-black shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(34,211,238,0.6)] disabled:opacity-50"
                  onClick={handleRecharge}
                  disabled={recharging}
                >
                  {recharging ? "Procesando..." : "Reclamar Ahora"}
                </button>
              ) : (
                <div className="flex flex-col items-center rounded-xl border border-white/5 bg-black/50 px-6 py-2 sm:items-end">
                  <p className="text-xs font-medium uppercase tracking-widest text-gray-500">
                    Disponible en
                  </p>
                  <p className="font-mono text-xl text-cyan-300">
                    {recharge
                      ? formatCountdown(recharge.msRemaining)
                      : "--:--:--"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* --- HISTORIAL DE JUEGOS --- */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-gray-200">
            Historial de Juego
          </h2>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-20 w-full animate-pulse rounded-2xl bg-white/5 backdrop-blur-md"
              />
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/5 bg-white/5 py-16 text-center backdrop-blur-md">
            <span className="mb-4 text-5xl opacity-50">📭</span>
            <p className="font-display text-xl font-semibold text-gray-300">
              Sin registros
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Aún no has jugado ninguna ronda. ¡Ve al lobby y prueba tu suerte!
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {history.map((h) => {
              const isExpanded = expanded === h.roundId;

              return (
                <li
                  key={h.roundId}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md transition-all hover:border-white/20"
                >
                  <button
                    className="flex w-full items-center justify-between p-4 text-left sm:p-5"
                    onClick={() => setExpanded(isExpanded ? null : h.roundId)}
                  >
                    {/* Lado Izquierdo: Icono, Juego y Fecha */}
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-black/40 text-2xl shadow-inner">
                        {GAME_ICON[h.game] || "🎮"}
                      </div>
                      <div>
                        <p className="font-display font-bold text-gray-200">
                          {h.game}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(h.date).toLocaleString("es-CO", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>

                    {/* Lado Derecho: P/L, Apuesta y Flecha */}
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p
                          className={`font-mono text-lg font-bold ${RESULT_COLOR[h.result] ?? "text-gray-300"}`}
                        >
                          {h.profitLoss > 0 ? "+" : ""}
                          {h.profitLoss.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Apuesta: {h.betAmount.toFixed(2)}
                        </p>
                      </div>

                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-400 transition-transform duration-300 ${isExpanded ? "rotate-180 bg-white/10 text-white" : ""}`}
                      >
                        ↓
                      </div>
                    </div>
                  </button>

                  {/* Detalles Expandibles (Provably Fair) */}
                  {isExpanded && (
                    <div className="border-t border-white/10 bg-black/60 p-4 sm:p-6">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="text-cyan-400">🔒</span>
                        <h3 className="font-display text-sm font-semibold text-cyan-400 uppercase tracking-widest">
                          Verificación Provably Fair
                        </h3>
                      </div>

                      <div className="grid gap-2 font-mono text-xs text-gray-400 sm:text-sm">
                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-white/5 pb-2">
                          <span className="text-gray-500">
                            Hash del Seed (Previo):
                          </span>
                          <span className="break-all text-gray-300">
                            {h.serverSeedHash}
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-white/5 pb-2">
                          <span className="text-gray-500">
                            Seed Revelado (Servidor):
                          </span>
                          <span className="break-all text-gray-300">
                            {h.serverSeed}
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-white/5 pb-2">
                          <span className="text-gray-500">
                            Seed del Cliente:
                          </span>
                          <span className="break-all text-gray-300">
                            {h.clientSeed}
                          </span>
                        </div>
                        <div className="flex justify-between gap-1">
                          <span className="text-gray-500">Nonce:</span>
                          <span className="text-gray-300">{h.nonce}</span>
                        </div>
                      </div>

                      <p className="mt-4 text-xs leading-relaxed text-gray-500 italic">
                        * Sistema criptográfico justo. Puedes recalcular el{" "}
                        <span className="font-bold text-gray-400">
                          SHA-256(Seed Revelado)
                        </span>{" "}
                        y confirmar que coincide matemáticamente con el Hash
                        generado antes de iniciar la ronda.
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
