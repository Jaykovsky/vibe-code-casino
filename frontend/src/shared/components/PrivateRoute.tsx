import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useSession } from "../auth/authClient";

export function PrivateRoute({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="vc-animate-fade-in flex min-h-screen flex-col items-center justify-center gap-3 text-text-muted">
        <span className="vc-animate-spin-cube inline-block text-4xl">🎲</span>
        Cargando...
      </div>
    );
  }

  if (!session) return <Navigate to="/" replace />;
  return <>{children}</>;
}
