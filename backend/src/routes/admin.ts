import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const adminRouter = Router();

adminRouter.get("/users", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: { transactions: true, categories: true, budgets: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});
