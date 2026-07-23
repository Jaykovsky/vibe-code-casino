import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../../../shared/components/Navbar";
import { api } from "../../../shared/api/client";
import { useWallet } from "../../../shared/wallet/WalletContext";
import { useToast } from "../../../shared/toast/ToastContext";
import type { BlackjackState } from "../../../shared/types";

function cardLabel(card: number) {
  if (card === 1) return "A";
  if (card === 11) return "J";
  if (card === 12) return "Q";
  if (card === 13) return "K";
  return String(card);
}

// Componente de Cartas Mejorado (Estilo Realista y Moderno)
function Hand({ cards, hidden }: { cards: number[]; hidden?: boolean }) {
  return (
    <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
      {cards.map((card, i) => {
        const label = cardLabel(card);
        // Si es una figura o un As, le damos un toque de color dorado oscuro
        const isFace = ["A", "J", "Q", "K"].includes(label);

        return (
          <div
            key={i}
            style={{ animationDelay: `${i * 150}ms` }}
            className="vc-animate-fade-in-up relative flex h-24 w-16 sm:h-32 sm:w-24 flex-col items-center justify-center rounded-xl border-2 border-white/80 bg-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:-translate-y-2 hover:rotate-2"
          >
            {/* Esquina superior izquierda */}
            <span
              className={`absolute left-1.5 top-1.5 sm:left-2 sm:top-2 text-xs sm:text-sm font-bold ${isFace ? "text-yellow-600" : "text-gray-800"}`}
            >
              {label}
            </span>

            {/* Centro */}
            <span
              className={`font-display text-3xl sm:text-5xl drop-shadow-md ${isFace ? "text-yellow-600" : "text-gray-900"}`}
            >
              {label}
            </span>

            {/* Esquina inferior derecha (invertida) */}
            <span
              className={`absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 rotate-180 text-xs sm:text-sm font-bold ${isFace ? "text-yellow-600" : "text-gray-800"}`}
            >
              {label}
            </span>
          </div>
        );
      })}

      {/* Carta Oculta de la Casa */}
      {hidden && (
        <div className="vc-animate-fade-in-up relative flex h-24 w-16 sm:h-32 sm:w-24 items-center justify-center rounded-xl border-2 border-yellow-500/50 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-700 via-yellow-900 to-black shadow-[0_4px_20px_rgba(234,179,8,0.3)]">
          {/* Patrón de dorso de carta */}
          <div className="absolute inset-1 rounded-lg border border-yellow-500/30 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjMDAwMDAwIiBmaWxsLW9wYWNpdHk9IjAiLz4KPHBhdGggZD0iTTAgMEw4IDhaTTAgOEw4IDBaIiBzdHJva2U9IiNlYWIzMDgiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPgo8L3N2Zz4=')] opacity-50"></div>
          <span className="relative z-10 text-3xl sm:text-4xl text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]">
            🚀
          </span>
        </div>
      )}
    </div>
  );
}

const RESULT_LABEL: Record<string, string> = {
  WIN: "¡Ganaste!",
  BLACKJACK: "¡Blackjack!",
  PUSH: "Empate, recuperas tu apuesta.",
  LOSE: "Perdiste esta mano.",
};

export default function Blackjack() {
  const navigate = useNavigate();
  const { setBalance } = useWallet();
  const toast = useToast();
  const [betAmount, setBetAmount] = useState(10);
  const [hand, setHand] = useState<BlackjackState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inProgress = hand && !hand.finished;

  function announceIfFinished(result: BlackjackState) {
    if (!result.finished) return;
    const profit = result.profitLoss >= 0 ? "+" : "";
    const detail = `${RESULT_LABEL[result.result]} (${profit}${result.profitLoss.toFixed(2)} V-Coins)`;
    if (result.result === "LOSE") toast.error(detail, "Mano terminada");
    else if (result.result === "PUSH") toast.info(detail, "Mano terminada");
    else toast.success(detail, "🎉 Mano terminada");
  }

  async function start() {
    setError("");
    setBusy(true);
    try {
      const result = await api.blackjackStart({ betAmount });
      setHand(result);
      if (result.balance !== undefined) setBalance(result.balance);
      announceIfFinished(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al jugar.");
    } finally {
      setBusy(false);
    }
  }

  async function act(action: "hit" | "stand" | "double") {
    if (!hand || hand.finished) return;
    setBusy(true);
    setError("");
    try {
      const fn =
        action === "hit"
          ? api.blackjackHit
          : action === "stand"
            ? api.blackjackStand
            : api.blackjackDouble;
      const result = await fn(hand.handId);
      setHand(result);
      if (result.balance !== undefined) setBalance(result.balance);
      announceIfFinished(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al jugar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0a0a0c] text-white overflow-hidden">
      {/* Luz ambiental dorada de fondo */}
      <div className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-yellow-500/10 mix-blend-screen blur-[150px]"></div>

      <Navbar />

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
        <button
          className="group self-start flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-gray-400 backdrop-blur-md transition-all hover:bg-white/10 hover:text-white"
          onClick={() => navigate("/lobby")}
        >
          <span className="transition-transform group-hover:-translate-x-1">
            ←
          </span>{" "}
          Volver al lobby
        </button>

        {/* Panel Principal (Mesa de Juego) */}
        <div className="vc-animate-scale-in flex flex-col items-center rounded-3xl border border-yellow-500/30 bg-black/60 p-6 sm:p-10 backdrop-blur-xl shadow-[0_0_50px_rgba(234,179,8,0.15)]">
          <div className="mb-8 text-center">
            <h1 className="font-display text-3xl font-bold sm:text-4xl">
              <span className="text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]">
                Blackjack VIP
              </span>
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              El Casino se planta en 17. Blackjack paga 2.5x.
            </p>
          </div>

          {/* Zona de Cartas */}
          {hand && (
            <div className="mb-10 flex w-full flex-col gap-10">
              {/* Mano de la Casa */}
              <div className="flex flex-col items-center">
                <div className="mb-4 flex items-center gap-2 rounded-full bg-black/50 px-4 py-1.5 border border-white/5 shadow-inner">
                  <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                    Dealer
                  </span>
                  {hand.finished && (
                    <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-yellow-500/20 px-2 text-xs font-bold text-yellow-400">
                      {hand.dealerScore}
                    </span>
                  )}
                </div>
                <Hand cards={hand.dealerHand} hidden={!hand.finished} />
              </div>

              {/* Tu Mano */}
              <div className="flex flex-col items-center">
                <div className="mb-4 flex items-center gap-2 rounded-full bg-black/50 px-4 py-1.5 border border-white/5 shadow-inner">
                  <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                    Tú
                  </span>
                  <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-cyan-500/20 px-2 text-xs font-bold text-cyan-400">
                    {hand.playerScore}
                  </span>
                </div>
                <Hand cards={hand.playerHand} />
              </div>
            </div>
          )}

          {/* Zona de Apuestas y Controles */}
          <div className="w-full max-w-md">
            {!hand || hand.finished ? (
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
                      className="w-full rounded-full border border-white/10 bg-white/5 py-4 pl-12 pr-4 text-center text-xl font-bold text-yellow-400 outline-none transition-all focus:border-yellow-500 focus:bg-yellow-500/5 focus:ring-2 focus:ring-yellow-500/20"
                      value={betAmount}
                      onChange={(e) => setBetAmount(Number(e.target.value))}
                      disabled={busy}
                    />
                  </div>
                </div>

                <button
                  className="w-full rounded-full bg-gradient-to-r from-yellow-500 to-yellow-600 px-6 py-4 font-bold text-black shadow-[0_0_20px_rgba(234,179,8,0.4)] transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(234,179,8,0.6)] disabled:opacity-50 disabled:hover:scale-100"
                  onClick={start}
                  disabled={busy}
                >
                  {busy
                    ? "Repartiendo..."
                    : hand
                      ? "Jugar otra vez"
                      : "Repartir Cartas"}
                </button>
              </div>
            ) : (
              <div className="vc-animate-fade-in-up flex flex-wrap justify-center gap-3">
                <button
                  className="flex-1 min-w-[100px] rounded-full bg-gradient-to-b from-yellow-400 to-yellow-600 px-4 py-3 font-bold text-black shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(234,179,8,0.5)] disabled:opacity-50 disabled:hover:-translate-y-0"
                  onClick={() => act("hit")}
                  disabled={busy}
                >
                  ➕ Pedir
                </button>
                <button
                  className="flex-1 min-w-[100px] rounded-full border-2 border-gray-500 bg-transparent px-4 py-3 font-bold text-gray-300 transition-all hover:-translate-y-1 hover:border-white hover:text-white disabled:opacity-50 disabled:hover:-translate-y-0"
                  onClick={() => act("stand")}
                  disabled={busy}
                >
                  ✋ Plantarse
                </button>
                {hand?.canDouble && (
                  <button
                    className="flex-1 min-w-[100px] rounded-full bg-gradient-to-b from-cyan-400 to-cyan-600 px-4 py-3 font-bold text-black shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-transform hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(34,211,238,0.5)] disabled:opacity-50 disabled:hover:-translate-y-0"
                    onClick={() => act("double")}
                    disabled={busy}
                  >
                    ✖️2 Doblar
                  </button>
                )}
              </div>
            )}

            {/* Mensajes de Error y Resultado */}
            {error && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-sm font-medium text-red-400">
                ⚠️ {error}
              </div>
            )}

            {hand?.finished && (
              <div
                className={`mt-6 vc-animate-scale-in rounded-2xl border p-4 text-center ${
                  hand.result === "LOSE"
                    ? "border-red-500/30 bg-red-500/10"
                    : hand.result === "PUSH"
                      ? "border-gray-500/30 bg-gray-500/10"
                      : "border-green-500/30 bg-green-500/10 shadow-[0_0_20px_rgba(34,197,94,0.2)]"
                }`}
              >
                <p
                  className={`font-display text-xl sm:text-2xl font-bold ${
                    hand.result === "LOSE"
                      ? "text-red-400"
                      : hand.result === "PUSH"
                        ? "text-gray-300"
                        : "text-green-400"
                  }`}
                >
                  {RESULT_LABEL[hand.result]}
                </p>
                <p
                  className={`mt-1 font-mono text-lg font-bold ${
                    hand.result === "LOSE" ? "text-red-300" : "text-green-300"
                  }`}
                >
                  {hand.profitLoss >= 0 ? "+" : ""}
                  {hand.profitLoss.toFixed(2)} V-Coins
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
