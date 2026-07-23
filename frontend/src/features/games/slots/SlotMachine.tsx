import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../../../shared/components/Navbar";
import { api } from "../../../shared/api/client";
import { useWallet } from "../../../shared/wallet/WalletContext";
import { useToast } from "../../../shared/toast/ToastContext";
import type { SlotsResult } from "../../../shared/types";

export default function SlotMachine() {
  const navigate = useNavigate();
  const { setBalance } = useWallet();
  const toast = useToast();
  const [betAmount, setBetAmount] = useState(10);
  const [spinning, setSpinning] = useState(false);
  const [last, setLast] = useState<SlotsResult | null>(null);
  const [error, setError] = useState("");

  async function play() {
    setError("");
    setSpinning(true);
    try {
      const result = await api.playSlots({ betAmount });

      // Simulamos un poco de tiempo extra de giro para aumentar la emoción
      setTimeout(() => {
        setLast(result);
        setBalance(result.balance);
        if (result.result === "WIN") {
          toast.success(
            `${result.reelResult.join(" ")} — ganaste ${result.payout.toFixed(2)} V-Coins.`,
            "🎉 ¡Ganaste!",
          );
        } else {
          toast.info(
            `${result.reelResult.join(" ")} — sin suerte esta vez.`,
            "Perdiste",
          );
        }
        setSpinning(false);
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al jugar.");
      setSpinning(false);
    }
  }

  const reels = last?.reelResult ?? ["❔", "❔", "❔"];

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0a0a0c] text-white overflow-hidden">
      {/* Luz ambiental Magenta de fondo */}
      <div className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-[#FF2FD1]/10 mix-blend-screen blur-[150px]"></div>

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

        {/* Panel Principal de la Máquina */}
        <div className="vc-animate-scale-in flex flex-col items-center rounded-3xl border border-[#FF2FD1]/30 bg-black/60 p-6 sm:p-10 backdrop-blur-xl shadow-[0_0_50px_rgba(255,47,209,0.15)]">
          <div className="mb-6 text-center">
            <h1 className="font-display text-3xl font-bold sm:text-5xl">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF2FD1] to-purple-500 drop-shadow-[0_0_15px_rgba(255,47,209,0.5)]">
                Cyber Slots
              </span>
            </h1>

            {/* Tabla de pagos compacta */}
            <div className="mt-4 inline-flex items-center gap-4 rounded-full border border-white/5 bg-white/5 px-4 py-2 text-xs font-medium text-gray-300">
              <span>
                3 iguales = <span className="text-[#FF2FD1]">10x</span>
              </span>
              <span className="h-1 w-1 rounded-full bg-gray-500"></span>
              <span>
                💎💎💎 = <span className="text-[#FF2FD1]">25x</span>
              </span>
              <span className="h-1 w-1 rounded-full bg-gray-500"></span>
              <span>
                2 iguales = <span className="text-[#FF2FD1]">2x</span>
              </span>
            </div>
          </div>

          {/* Zona de Rodillos (Reels) */}
          <div className="mb-8 rounded-3xl border-4 border-gray-900 bg-black p-4 shadow-[0_0_30px_rgba(255,47,209,0.2)_inset]">
            <div className="flex justify-center gap-2 sm:gap-4">
              {reels.map((symbol, i) => (
                <div
                  key={i}
                  className="relative grid h-28 w-20 sm:h-36 sm:w-28 place-items-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 shadow-inner"
                >
                  {/* Sombra interna para dar profundidad de tambor */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60 z-10"></div>

                  {/* Símbolo con efecto de giro */}
                  <div
                    className={`text-5xl sm:text-6xl drop-shadow-lg transition-all duration-75 ${
                      spinning
                        ? "animate-pulse blur-[2px] -translate-y-1 scale-y-125 opacity-80"
                        : "vc-animate-scale-in translate-y-0 scale-y-100 opacity-100"
                    }`}
                    style={{
                      animationDelay: spinning ? `${i * 100}ms` : "0ms",
                    }}
                  >
                    {spinning ? "🌀" : symbol}
                  </div>
                </div>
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
                    className="w-full rounded-full border border-white/10 bg-white/5 py-4 pl-12 pr-4 text-center text-xl font-bold text-[#FF2FD1] outline-none transition-all focus:border-[#FF2FD1] focus:bg-[#FF2FD1]/5 focus:ring-2 focus:ring-[#FF2FD1]/20"
                    value={betAmount}
                    onChange={(e) => setBetAmount(Number(e.target.value))}
                    disabled={spinning}
                  />
                </div>
              </div>

              {/* Botón de Girar (Spin) */}
              <button
                className="group relative w-full overflow-hidden rounded-full bg-gradient-to-r from-[#FF2FD1] to-purple-600 px-6 py-4 font-bold text-white shadow-[0_0_20px_rgba(255,47,209,0.4)] transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,47,209,0.6)] disabled:opacity-75 disabled:hover:scale-100"
                onClick={play}
                disabled={spinning}
              >
                <div
                  className={`absolute inset-0 bg-white/20 transition-transform duration-500 ${spinning ? "translate-x-0" : "-translate-x-full group-hover:translate-x-full"}`}
                ></div>
                <span className="relative z-10 text-lg uppercase tracking-widest">
                  {spinning ? "Girando..." : "Tirar de la palanca"}
                </span>
              </button>
            </div>

            {/* Mensajes de Error y Resultado */}
            {error && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-sm font-medium text-red-400">
                ⚠️ {error}
              </div>
            )}

            {last && !spinning && (
              <div
                className={`mt-6 vc-animate-scale-in rounded-2xl border p-4 text-center ${
                  last.result === "WIN"
                    ? "border-[#FF2FD1]/40 bg-[#FF2FD1]/10 shadow-[0_0_20px_rgba(255,47,209,0.2)]"
                    : "border-gray-500/30 bg-gray-500/10"
                }`}
              >
                <p
                  className={`font-display text-xl sm:text-2xl font-bold ${
                    last.result === "WIN"
                      ? "text-transparent bg-clip-text bg-gradient-to-r from-[#FF2FD1] to-purple-400"
                      : "text-gray-400"
                  }`}
                >
                  {last.result === "WIN"
                    ? "¡PREMIO MAYOR!"
                    : "Sin suerte esta vez"}
                </p>
                {last.result === "WIN" && (
                  <p className="mt-1 font-mono text-lg font-bold text-[#FF2FD1]">
                    +{last.payout.toFixed(2)} V-Coins
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500 uppercase tracking-widest">
                  Combinación: {last.outcome}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
