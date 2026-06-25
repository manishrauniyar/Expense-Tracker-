import { Prisma } from "../generated/prisma/client.js";
import { TransactionType } from "../generated/prisma/enums.js";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { AuthRequest } from "../middleware/auth.js";

export const transactionsRouter = Router();

const transactionSchema = z.object({
  title: z.string().min(2, "Title is too short"),
  amount: z.coerce.number().positive("Amount must be positive"),
  type: z.nativeEnum(TransactionType),
  note: z.string().optional().nullable(),
  paymentMethod: z.string().min(2).default("Cash"),
  date: z.coerce.date().default(() => new Date()),
  categoryId: z.string().optional().nullable()
});

function serializeTransaction(transaction: any) {
  return {
    ...transaction,
    amount: Number(transaction.amount)
  };
}

async function ensureUserCategory(userId: string, categoryId?: string | null) {
  if (!categoryId) return null;
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new Error("Invalid category selected");
  return category.id;
}

transactionsRouter.get("/", async (req, res, next) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { type, categoryId, q, from, to } = req.query;
    const where: Prisma.TransactionWhereInput = { userId };

    if (type === "INCOME" || type === "EXPENSE") where.type = type;
    if (typeof categoryId === "string" && categoryId) where.categoryId = categoryId;
    if (typeof q === "string" && q.trim()) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { note: { contains: q, mode: "insensitive" } },
        { paymentMethod: { contains: q, mode: "insensitive" } }
      ];
    }
    if (typeof from === "string" || typeof to === "string") {
      where.date = {};
      if (typeof from === "string" && from) where.date.gte = new Date(from);
      if (typeof to === "string" && to) where.date.lte = new Date(to);
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { date: "desc" }
    });

    res.json({ success: true, data: transactions.map(serializeTransaction) });
  } catch (error) {
    next(error);
  }
});

transactionsRouter.post("/", async (req, res, next) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const body = transactionSchema.parse(req.body);
    const categoryId = await ensureUserCategory(userId, body.categoryId);
    const transaction = await prisma.transaction.create({
      data: {
        ...body,
        userId,
        amount: new Prisma.Decimal(body.amount),
        categoryId
      },
      include: { category: true }
    });
    res.status(201).json({ success: true, data: serializeTransaction(transaction) });
  } catch (error) {
    next(error);
  }
});

transactionsRouter.put("/:id", async (req, res, next) => {
  try {
    const userId = (req as unknown as AuthRequest).user.id;
    const body = transactionSchema.partial().parse(req.body);

    const existing = await prisma.transaction.findFirst({ where: { id: req.params.id, userId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }

    const categoryId = body.categoryId === undefined ? undefined : await ensureUserCategory(userId, body.categoryId);
    const transaction = await prisma.transaction.update({
      where: { id: req.params.id },
      data: {
        ...body,
        amount: body.amount === undefined ? undefined : new Prisma.Decimal(body.amount),
        categoryId
      },
      include: { category: true }
    });
    res.json({ success: true, data: serializeTransaction(transaction) });
  } catch (error) {
    next(error);
  }
});

transactionsRouter.delete("/:id", async (req, res, next) => {
  try {
    const userId = (req as unknown as AuthRequest).user.id;
    const result = await prisma.transaction.deleteMany({ where: { id: req.params.id, userId } });

    if (result.count === 0) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }

    res.json({ success: true, message: "Transaction deleted" });
  } catch (error) {
    next(error);
  }
});
