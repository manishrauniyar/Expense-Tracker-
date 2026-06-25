import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { AuthRequest } from "../middleware/auth.js";

export const categoriesRouter = Router();

const categorySchema = z.object({
  name: z.string().min(2, "Category name is too short"),
  icon: z.string().min(1).default("💸"),
  color: z.string().min(3).default("#6366f1")
});

categoriesRouter.get("/", async (req, res, next) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const categories = await prisma.category.findMany({
      where: { userId },
      orderBy: { name: "asc" }
    });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
});

categoriesRouter.post("/", async (req, res, next) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const body = categorySchema.parse(req.body);
    const category = await prisma.category.create({ data: { ...body, userId } });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
});

categoriesRouter.delete("/:id", async (req, res, next) => {
  try {
    const userId = (req as unknown as AuthRequest).user.id;
    const result = await prisma.category.deleteMany({ where: { id: req.params.id, userId } });

    if (result.count === 0) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    res.json({ success: true, message: "Category deleted" });
  } catch (error) {
    next(error);
  }
});
