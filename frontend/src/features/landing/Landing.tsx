import { useState } from "react";
import { Navbar } from "../../shared/components/Navbar";
import { AuthModal } from "../auth/AuthModal";

export default function Landing() {
  const [modal, setModal] = useState<"login" | "register" | null>(null);

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-[#050505] text-white selection:bg-cyan-500/30">
      {/* --- FONDOS Y EFECTOS AMBIENTALES --- */}
      {/* Luces de neón difuminadas */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-[#FF2FD1]/20 mix-blend-screen blur-[120px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-cyan-500/20 mix-blend-screen blur-[120px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/10 mix-blend-screen blur-[150px]"></div>

      {/* Grid cibernético de fondo */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

      {/* --- TARJETAS FLOTANTES DE CRISTAL (Solo Desktop) --- */}
      <div className="pointer-events-none absolute left-[10%] top-[25%] hidden animate-[bounce_6s_infinite] items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-[0_0_30px_rgba(34,211,238,0.15)] -rotate-12 lg:flex">
        <span className="text-6xl drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-transform duration-500 hover:scale-110">
          🎲
        </span>
      </div>

      <div className="pointer-events-none absolute right-[10%] top-[20%] hidden animate-[bounce_5s_infinite_reverse] items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-[0_0_30px_rgba(255,47,209,0.15)] rotate-12 lg:flex">
        <span className="text-6xl drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-transform duration-500 hover:scale-110">
          🎰
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-[15%] left-[20%] hidden animate-[bounce_7s_infinite] items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md shadow-[0_0_30px_rgba(168,85,247,0.15)] -rotate-6 lg:flex">
        <span className="text-5xl drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-transform duration-500 hover:scale-110">
          🃏
        </span>
      </div>

      {/* --- NAVBAR --- */}
      <div className="relative z-20">
        <Navbar
          onLoginClick={() => setModal("login")}
          onRegisterClick={() => setModal("register")}
        />
      </div>

      {/* --- CONTENIDO PRINCIPAL --- */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="vc-animate-fade-in-up flex flex-col items-center justify-center text-center">
          {/* Badge superior animado */}
          <div className="group relative mb-8 inline-flex cursor-default items-center gap-3 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-5 py-2 text-sm font-medium text-cyan-300 backdrop-blur-md transition-all hover:border-cyan-400/50 hover:bg-cyan-400/20">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
            </span>
            Sistema 100% Provably Fair Integrado
          </div>

          {/* Título Principal */}
          <h1 className="mb-6 font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
            Bienvenido a <br className="hidden sm:block" />
            <span className="relative mt-2 inline-block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-[#FF2FD1] drop-shadow-[0_0_20px_rgba(255,47,209,0.3)]">
              Vibe Coders Casino
            </span>
          </h1>

          {/* Descripción */}
          <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-gray-400 sm:text-xl">
            La nueva era del entretenimiento digital. Juega a los Dados,
            Tragamonedas y Blackjack de forma{" "}
            <span className="text-gray-200 font-semibold">100% gratuita</span>.
            Verifica cada resultado criptográficamente.
          </p>

          {/* Píldoras de características */}
          <div className="mb-12 flex flex-wrap justify-center gap-4 text-sm font-medium text-gray-300">
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 backdrop-blur-sm border border-white/10">
              <span className="text-cyan-400">⚡</span> Juego Instantáneo
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 backdrop-blur-sm border border-white/10">
              <span className="text-purple-400">🎁</span> Recargas Diarias
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 backdrop-blur-sm border border-white/10">
              <span className="text-[#FF2FD1]">🔒</span> Máxima Transparencia
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex w-full flex-col justify-center gap-4 sm:max-w-md sm:flex-row sm:gap-6">
            <button
              className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-[#FF2FD1] to-purple-600 px-8 py-4 font-bold text-white shadow-[0_0_30px_rgba(255,47,209,0.3)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,47,209,0.6)] sm:w-auto"
              onClick={() => setModal("register")}
            >
              <span className="relative z-10 flex items-center gap-2">
                Crear cuenta gratis{" "}
                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
              <div className="absolute inset-0 z-0 h-full w-full bg-white/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            </button>

            <button
              className="flex w-full items-center justify-center rounded-full border-2 border-white/10 bg-white/5 px-8 py-4 font-bold text-white backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:text-cyan-300 hover:shadow-[0_0_25px_rgba(34,211,238,0.2)] sm:w-auto"
              onClick={() => setModal("login")}
            >
              Iniciar sesión
            </button>
          </div>

          {/* Disclaimer */}
          <p className="mt-12 text-xs font-medium tracking-wide text-gray-600">
            🔞 PLATAFORMA RECREATIVA (18+). NO SE OPERA CON DINERO REAL.
          </p>
        </div>
      </main>

      {/* --- MODAL --- */}
      {modal && (
        <div className="relative z-50">
          <AuthModal
            mode={modal}
            onClose={() => setModal(null)}
            onSwitchMode={setModal}
          />
        </div>
      )}
    </div>
  );
}
