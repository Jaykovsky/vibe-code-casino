import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../shared/httpError";

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    const body: Record<string, unknown> = { error: err.message };
    if (err.meta) Object.assign(body, err.meta);
    return res.status(err.status).json(body);
  }

  req.log?.error({ err }, "Unhandled error");
  // eslint-disable-next-line no-console
  console.error(err);
  return res.status(500).json({ error: "Error interno del servidor." });
}
