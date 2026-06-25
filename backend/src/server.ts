import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { adminRouter } from "./routes/admin.js";
import { analyticsRouter } from "./routes/analytics.js";
import { authRouter } from "./routes/auth.js";
import { budgetsRouter } from "./routes/budgets.js";
import { categoriesRouter } from "./routes/categories.js";
import { transactionsRouter } from "./routes/transactions.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { requireAuth } from "./middleware/auth.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Expense Tracker API is running" });
});

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/categories", requireAuth, categoriesRouter);
app.use("/api/transactions", requireAuth, transactionsRouter);
app.use("/api/budgets", requireAuth, budgetsRouter);
app.use("/api/analytics", requireAuth, analyticsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`🚀 API running on http://localhost:${port}`);
});
