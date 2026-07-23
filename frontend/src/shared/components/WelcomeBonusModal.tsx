interface WelcomeBonusModalProps {
  username: string;
  bonusAmount: number;
  onClose: () => void;
}

const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 47) % 100}%`,
  delay: `${(i % 5) * 0.2}s`,
  duration: `${1.5 + (i % 3) * 0.5}s`,
  emoji: ["🎉", "💰", "🎊", "✨", "💎"][i % 5],
}));

export function WelcomeBonusModal({
  username,
  bonusAmount,
  onClose,
}: WelcomeBonusModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md transition-all">
      {/* Contenedor Principal del Modal */}
      <div className="vc-animate-scale-in relative w-full max-w-md overflow-hidden rounded-3xl border border-[#FF2FD1]/40 bg-[#0a0a0c]/95 p-8 text-center shadow-[0_0_50px_rgba(255,47,209,0.25)] backdrop-blur-xl sm:p-10">
        {/* Brillo interno superior */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#FF2FD1]/15 to-transparent"></div>

        {/* Zona de Confeti (Mejorada) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
          {CONFETTI.map((c, i) => (
            <span
              key={i}
              className="absolute -top-10 text-xl opacity-80"
              style={{
                left: c.left,
                animation: `vc-confetti-fall ${c.duration} ease-in ${c.delay} infinite`,
              }}
            >
              {c.emoji}
            </span>
          ))}
        </div>

        <div className="relative z-10">
          {/* Icono de Regalo Flotante */}
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-[#FF2FD1]/30 bg-[#FF2FD1]/10 shadow-[0_0_30px_rgba(255,47,209,0.3)]">
            <span className="animate-bounce text-5xl drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
              🎁
            </span>
          </div>

          {/* Textos de Bienvenida */}
          <h2 className="mb-2 font-display text-3xl font-extrabold tracking-tight text-white">
            ¡Bienvenido,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF2FD1] to-purple-400">
              {username}
            </span>
            !
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-gray-300">
            Tu cuenta ha sido creada con éxito. Como regalo de bienvenida, hemos
            depositado créditos gratis en tu billetera:
          </p>

          {/* Tarjeta de Recompensa */}
          <div className="mx-auto mb-6 flex max-w-[280px] flex-col items-center justify-center rounded-2xl border border-green-500/30 bg-green-500/10 py-5 shadow-[inset_0_0_20px_rgba(34,197,94,0.1)]">
            <span className="text-xs font-bold uppercase tracking-widest text-green-500/70">
              Bono Acreditado
            </span>
            <p className="font-mono text-4xl font-bold text-green-400 drop-shadow-[0_0_15px_rgba(34,197,94,0.6)]">
              +{bonusAmount.toFixed(2)}
            </p>
            <span className="mt-1 text-sm font-semibold text-green-300">
              V-Coins
            </span>
          </div>

          {/* Advertencia Recreativa */}
          <p className="mb-8 text-xs font-medium tracking-wide text-gray-500">
            * Plataforma 100% recreativa. No se utiliza dinero real. ¡Recibirás
            una recarga diaria gratis mientras juegues!
          </p>

          {/* Botón de Acción */}
          <button
            className="group relative w-full overflow-hidden rounded-full bg-gradient-to-r from-[#FF2FD1] to-purple-600 px-8 py-4 font-bold text-white shadow-[0_0_20px_rgba(255,47,209,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,47,209,0.6)]"
            onClick={onClose}
          >
            <span className="relative z-10 flex items-center justify-center gap-2 text-lg tracking-wide">
              ¡Empezar a Jugar!{" "}
              <span className="transition-transform group-hover:translate-x-1">
                🚀
              </span>
            </span>
            <div className="absolute inset-0 z-0 h-full w-full bg-white/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
          </button>
        </div>
      </div>
    </div>
  );
}
