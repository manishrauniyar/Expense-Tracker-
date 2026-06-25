export type TransactionType = "INCOME" | "EXPENSE";
export type Role = "USER" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
};

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  note?: string | null;
  paymentMethod: string;
  date: string;
  category?: Category | null;
  categoryId?: string | null;
};

export type Budget = {
  id: string;
  month: string;
  limit: number;
  category: Category;
};

export type Analytics = {
  month: string;
  income: number;
  expense: number;
  balance: number;
  savingsRate: number;
  transactionCount: number;
  byCategory: { name: string; icon: string; color: string; total: number }[];
  daily: { day: string; income: number; expense: number }[];
  budgetProgress: {
    id: string;
    limit: number;
    spent: number;
    remaining: number;
    percentage: number;
    category: Category;
  }[];
};

export type TransactionFormState = {
  title: string;
  amount: string;
  type: TransactionType;
  categoryId: string;
  paymentMethod: string;
  date: string;
  note: string;
};
