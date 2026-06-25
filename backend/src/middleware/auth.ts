import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

type Role = "USER" | "ADMIN";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

export type AuthRequest = Request & { user: AuthUser };

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing in backend/.env");
  return secret;
}

export function signAuthToken(user: AuthUser) {
  const expiresIn = (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"];
  return jwt.sign(user, getJwtSecret(), { expiresIn });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized. Please login first." });
    }

    const decoded = jwt.verify(token, getJwtSecret()) as AuthUser;
    if (!decoded?.id || !decoded?.email) {
      return res.status(401).json({ success: false, message: "Invalid auth token" });
    }

    (req as AuthRequest).user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role
    };

    next();
  } catch {
    return res.status(401).json({ success: false, message: "Session expired. Please login again." });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as AuthRequest).user;
  if (user.role !== "ADMIN") {
    return res.status(403).json({ success: false, message: "Forbidden. Admin access required." });
  }
  next();
}
