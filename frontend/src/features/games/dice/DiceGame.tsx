import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../../../shared/components/Navbar";
import { api } from "../../../shared/api/client";
import { useWallet } from "../../../shared/wallet/WalletContext";
import { useToast } from "../../../shared/toast/ToastContext";
import type { DiceResult } from "../../../shared/types";

// Componente visual para un dado premium
function DiceFace({ value, rolling }: { value: number; rolling: boolean }) {
  // Patrones de puntos en una cuadrícula 3x3 para las caras del 1 al 6
  const dotPatterns: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };

  const activeDots = dotPatterns[value] || dotPatterns[1];

  return (
    <div
      className={`relative grid h-24 w-24 sm:h-32 sm:w-32 grid-cols-3 grid-rows-3 gap-1 rounded-2xl border-t border-white/30 bg-gradient-to-br from-cyan-400 to-blue-600 p-3 sm:p-4 shadow-[0_10px_30px_rgba(34,211,238,0.4)] transition-all duration-300 ${
        rolling
          ? "animate-spin scale-110 blur-[2px]"
          : "vc-animate-scale-in hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(34,211,238,0.6)]"
      }`}
    >
      {/* Sombra interna para dar volumen */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-black/10 shadow-[inset_0_-8px_15px_rgba(0,0,0,0.2)]"></div>

      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="flex h-full w-full items-center justify-center">
          {activeDots.includes(i) && (
            <div className="h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function DiceGame() {
  const navigate = useNavigate();
  const { setBalance } = useWallet();
  const toast = useToast();
  const [betAmount, setBetAmount] = useState(10);
  const [target, setTarget] = useState(3);
  const [rolling, setRolling] = useState(false);
  const [last, setLast] = useState<DiceResult | null>(null);
  const [error, setError] = useState("");

  // Estado para la animación visual del dado rodando
  const [visualValue, setVisualValue] = useState(3);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (rolling) {
      interval = setInterval(() => {
        setVisualValue(Math.floor(Math.random() * 6) + 1);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [rolling]);

  async function play() {
    setError("");
    setRolling(true);
    try {
      const result = await api.playDice({ betAmount, targetNumber: target });

      // Simulamos tiempo de lanzamiento para crear emoción
      setTimeout(() => {
        setLast(result);
        setVisualValue(result.diceResult);
        setBalance(result.balance);

        if (result.result === "WIN") {
          toast.success(
            `Salió ${result.diceResult}. Ganaste ${result.payout.toFixed(2)} V-Coins.`,
            "🎉 ¡Impacto Directo!",
          );
        } else {
          toast.info(
            `Salió ${result.diceResult}, apostaste al ${target}. Sigue intentando.`,
            "Fallaste",
          );
        }
        setRolling(false);
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al jugar.");
      setRolling(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0a0a0c] text-white overflow-hidden">
      {/* Luz ambiental Cyan de fondo */}
      <div className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-cyan-500/10 mix-blend-screen blur-[150px]"></div>

      <Navbar />

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
        <button
          className="group self-start flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-gray-400 backdrop-blur-md transition-all hover:bg-white/10 hover:text-white"
          onClick={() => navigate("/lobby")}
        >
          <span className="transition-transform group-hover:-translate-x-1">
            ←
          </span>{" "}
          Volver al lobby
        </button>

        {/* Panel Principal */}
        <div className="vc-animate-scale-in flex flex-col items-center rounded-3xl border border-cyan-500/30 bg-black/60 p-6 sm:p-10 backdrop-blur-xl shadow-[0_0_50px_rgba(34,211,238,0.15)]">
          <div className="mb-6 text-center">
            <h1 className="font-display text-3xl font-bold sm:text-5xl">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-500 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]">
                Quantum Dice
              </span>
            </h1>
            <p className="mt-3 text-sm text-gray-400">
              Adivina el número exacto. Si aciertas, multiplicas tu apuesta por{" "}
              <span className="font-bold text-cyan-400">x5</span>.
            </p>
          </div>

          {/* Zona del Dado Visual */}
          <div className="mb-8 flex h-40 w-full items-center justify-center rounded-3xl border border-white/5 bg-black/50 shadow-inner">
            <DiceFace value={visualValue} rolling={rolling} />
          </div>

          {/* Selector de Número Objetivo */}
          <div className="mb-8 w-full max-w-sm">
            <label className="mb-3 block text-center text-sm font-medium uppercase tracking-widest text-gray-400">
              Elige tu número
            </label>
            <div className="flex justify-between gap-2 sm:gap-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  onClick={() => setTarget(n)}
                  disabled={rolling}
                  className={`relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl font-display text-xl sm:text-2xl transition-all duration-200 ${
                    target === n
                      ? "border-2 border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.4)] scale-110"
                      : "border border-white/10 bg-white/5 text-gray-400 hover:border-white/30 hover:bg-white/10 hover:text-white"
                  } disabled:opacity-50 disabled:hover:scale-100 disabled:hover:border-white/10`}
                >
                  {n}
                  {target === n && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-cyan-400">
                      <span className="h-2 w-2 animate-ping rounded-full bg-white opacity-75"></span>
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Controles de Apuesta */}
          <div className="w-full max-w-sm">
            <div className="vc-animate-fade-in-up flex flex-col items-center gap-4">
              <div className="w-full relative">
                <label className="mb-2 block text-center text-sm font-medium text-gray-300">
                  Monto de Apuesta
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-xl">🪙</span>
                  <input
                    type="number"
                    min={1}
                    className="w-full rounded-full border border-white/10 bg-white/5 py-4 pl-12 pr-4 text-center text-xl font-bold text-cyan-400 outline-none transition-all focus:border-cyan-500 focus:bg-cyan-500/5 focus:ring-2 focus:ring-cyan-500/20"
                    value={betAmount}
                    onChange={(e) => setBetAmount(Number(e.target.value))}
                    disabled={rolling}
                  />
                </div>
              </div>

              {/* Botón de Lanzar */}
              <button
                className="group w-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-4 font-bold text-black shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(34,211,238,0.6)] disabled:opacity-75 disabled:hover:scale-100"
                onClick={play}
                disabled={rolling}
              >
                <span className="text-lg uppercase tracking-widest">
                  {rolling ? "Lanzando..." : "Lanzar Dado"}
                </span>
              </button>
            </div>

            {/* Mensajes de Error y Resultado */}
            {error && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-sm font-medium text-red-400">
                ⚠️ {error}
              </div>
            )}

            {last && !rolling && (
              <div
                className={`mt-6 vc-animate-scale-in rounded-2xl border p-4 text-center ${
                  last.result === "WIN"
                    ? "border-cyan-500/40 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                    : "border-gray-500/30 bg-gray-500/10"
                }`}
              >
                <p
                  className={`font-display text-xl sm:text-2xl font-bold ${
                    last.result === "WIN" ? "text-cyan-300" : "text-gray-400"
                  }`}
                >
                  {last.result === "WIN"
                    ? "¡ACIERTO PERFECTO!"
                    : `Salió el ${last.diceResult}`}
                </p>
                {last.result === "WIN" && (
                  <p className="mt-1 font-mono text-lg font-bold text-cyan-300">
                    +{last.payout.toFixed(2)} V-Coins
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
