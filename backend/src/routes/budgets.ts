import { Prisma } from "../generated/prisma/client.js";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

import { AuthRequest } from "../middleware/auth.js";

export const budgetsRouter = Router();

const budgetSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be YYYY-MM"),
  limit: z.coerce.number().positive("Budget limit must be positive"),
  categoryId: z.string().min(1)
});

function serializeBudget(budget: any) {
  return { ...budget, limit: Number(budget.limit) };
}

async function ensureUserCategory(userId: string, categoryId: string) {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new Error("Invalid category selected");
}

budgetsRouter.get("/", async (req, res, next) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const month = typeof req.query.month === "string" ? req.query.month : undefined;
    const budgets = await prisma.budget.findMany({
      where: month ? { month, userId } : { userId },
      include: { category: true },
      orderBy: { createdAt: "desc" }
    });
    res.json({ success: true, data: budgets.map(serializeBudget) });
  } catch (error) {
    next(error);
  }
});

budgetsRouter.post("/", async (req, res, next) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const body = budgetSchema.parse(req.body);
    await ensureUserCategory(userId, body.categoryId);

    const budget = await prisma.budget.upsert({
      where: { userId_month_categoryId: { userId, month: body.month, categoryId: body.categoryId } },
      update: { limit: new Prisma.Decimal(body.limit) },
      create: {
        userId,
        month: body.month,
        limit: new Prisma.Decimal(body.limit),
        categoryId: body.categoryId
      },
      include: { category: true }
    });
    res.status(201).json({ success: true, data: serializeBudget(budget) });
  } catch (error) {
    next(error);
  }
});

budgetsRouter.delete("/:id", async (req, res, next) => {
  try {
    const userId = (req as unknown as AuthRequest).user.id;
    
    const result = await prisma.budget.deleteMany({ where: { id: req.params.id, userId } });

    if (result.count === 0) {
      return res.status(404).json({ success: false, message: "Budget not found" });
    }

    res.json({ success: true, message: "Budget deleted" });
  } catch (error) {
    next(error);
  }
});
