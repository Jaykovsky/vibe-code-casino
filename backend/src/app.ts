import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import { env } from "./lib/env";
import { attachSession } from "./middleware/session";
import { errorHandler } from "./middleware/errorHandler";
import { gamePlayLimiter, authLimiter } from "./middleware/rateLimit";
import { walletRouter } from "./features/wallet/wallet.routes";
import { gamesRouter } from "./features/games/games.routes";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: false, // frontend is a separate origin (SPA), no inline HTML served here
    }),
  );
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    }),
  );
  app.use(pinoHttp({ level: env.NODE_ENV === "production" ? "info" : "warn" }));

  // better-auth needs to parse the raw request body itself, so it is mounted
  // BEFORE express.json() and before our session middleware.
  app.use("/api/auth", authLimiter);
  app.all("/api/auth/*", toNodeHandler(auth));

  app.use(express.json());
  app.use(cookieParser());
  app.use(attachSession);
  app.use(morgan("dev"));

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/wallet", walletRouter);
  app.use("/api/games", gamePlayLimiter, gamesRouter);

  app.use((_req, res) =>
    res.status(404).json({ error: "Ruta no encontrada." }),
  );
  app.use(errorHandler);

  return app;
}
