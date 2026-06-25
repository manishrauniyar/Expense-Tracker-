import { TransactionType } from "../generated/prisma/enums.js";
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { AuthRequest } from "../middleware/auth.js";

export const analyticsRouter = Router();

function getMonthRange(month: string) {
  const [year, monthIndex] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthIndex - 1, 1));
  const end = new Date(Date.UTC(year, monthIndex, 1));
  return { start, end };
}

analyticsRouter.get("/summary", async (req, res, next) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const month = typeof req.query.month === "string" ? req.query.month : new Date().toISOString().slice(0, 7);
    const { start, end } = getMonthRange(month);

    const [transactions, budgets] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId, date: { gte: start, lt: end } },
        include: { category: true },
        orderBy: { date: "asc" }
      }),
      prisma.budget.findMany({
        where: { userId, month },
        include: { category: true }
      })
    ]);

    const income = transactions
      .filter((t) => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expense = transactions
      .filter((t) => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const byCategory = transactions
      .filter((t) => t.type === TransactionType.EXPENSE)
      .reduce<Record<string, { name: string; icon: string; color: string; total: number }>>((acc, t) => {
        const id = t.category?.id || "uncategorized";
        if (!acc[id]) {
          acc[id] = {
            name: t.category?.name || "Uncategorized",
            icon: t.category?.icon || "💸",
            color: t.category?.color || "#64748b",
            total: 0
          };
        }
        acc[id].total += Number(t.amount);
        return acc;
      }, {});

    const daily = transactions.reduce<Record<string, { day: string; income: number; expense: number }>>((acc, t) => {
      const day = t.date.toISOString().slice(8, 10);
      if (!acc[day]) acc[day] = { day, income: 0, expense: 0 };
      if (t.type === TransactionType.INCOME) acc[day].income += Number(t.amount);
      else acc[day].expense += Number(t.amount);
      return acc;
    }, {});

    const budgetProgress = budgets.map((budget) => {
      const spent = transactions
        .filter((t) => t.type === TransactionType.EXPENSE && t.categoryId === budget.categoryId)
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const limit = Number(budget.limit);
      return {
        id: budget.id,
        month: budget.month,
        limit,
        spent,
        remaining: Math.max(limit - spent, 0),
        percentage: limit > 0 ? Math.min(Math.round((spent / limit) * 100), 999) : 0,
        category: budget.category
      };
    });

    res.json({
      success: true,
      data: {
        month,
        income,
        expense,
        balance: income - expense,
        savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0,
        transactionCount: transactions.length,
        byCategory: Object.values(byCategory).sort((a, b) => b.total - a.total),
        daily: Object.values(daily),
        budgetProgress
      }
    });
  } catch (error) {
    next(error);
  }
});
