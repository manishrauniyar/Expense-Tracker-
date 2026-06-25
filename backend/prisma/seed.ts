import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../src/generated/prisma/client.js";
import { TransactionType } from "../src/generated/prisma/enums.js";
import { defaultCategories } from "../src/lib/defaultCategories.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing in backend/.env");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString })
});

async function main() {
  const passwordHash = await bcrypt.hash("123456", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@spendwise.com" },
    update: { name: "Demo User", passwordHash },
    create: {
      name: "Demo User",
      email: "demo@spendwise.com",
      passwordHash,
      role: "USER"
    }
  });

  for (const category of defaultCategories) {
    await prisma.category.upsert({
      where: { userId_name: { userId: user.id, name: category.name } },
      update: category,
      create: { ...category, userId: user.id }
    });
  }

  const food = await prisma.category.findFirst({ where: { userId: user.id, name: "Food" } });
  const salary = await prisma.category.findFirst({ where: { userId: user.id, name: "Salary" } });
  const travel = await prisma.category.findFirst({ where: { userId: user.id, name: "Travel" } });

  await prisma.transaction.createMany({
    data: [
      {
        title: "Monthly salary",
        amount: new Prisma.Decimal(45000),
        type: TransactionType.INCOME,
        paymentMethod: "Bank",
        date: new Date(),
        userId: user.id,
        categoryId: salary?.id
      },
      {
        title: "Dinner",
        amount: new Prisma.Decimal(350),
        type: TransactionType.EXPENSE,
        paymentMethod: "UPI",
        date: new Date(),
        userId: user.id,
        categoryId: food?.id
      },
      {
        title: "Metro recharge",
        amount: new Prisma.Decimal(500),
        type: TransactionType.EXPENSE,
        paymentMethod: "Card",
        date: new Date(),
        userId: user.id,
        categoryId: travel?.id
      }
    ],
    skipDuplicates: true
  });

  if (food) {
    const month = new Date().toISOString().slice(0, 7);
    await prisma.budget.upsert({
      where: { userId_month_categoryId: { userId: user.id, month, categoryId: food.id } },
      update: { limit: new Prisma.Decimal(5000) },
      create: { userId: user.id, month, categoryId: food.id, limit: new Prisma.Decimal(5000) }
    });
  }

  console.log("✅ Demo user seeded");
  console.log("Email: demo@spendwise.com");
  console.log("Password: 123456");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
