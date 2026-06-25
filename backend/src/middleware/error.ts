import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function notFound(req: Request, res: Response) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.flatten().fieldErrors
    });
  }

  if (err instanceof Error) {
    const message = err.message;
    const status = message.includes("Invalid category") ? 400 : 500;
    return res.status(status).json({ success: false, message });
  }

  return res.status(500).json({ success: false, message: "Something went wrong" });
}
