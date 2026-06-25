# SpendWise Expense Tracker

Full-stack expense tracker using Next.js, Tailwind CSS, Express.js, PostgreSQL, Prisma 7, JWT authentication, and user-wise authorization.

## New features

- Login and signup pages
- JWT authentication
- Protected backend APIs
- Protected Next.js dashboard route with `src/proxy.ts`
- User-wise data authorization
- Demo seeded user
- Component-based frontend structure
- Role-ready admin route: `GET /api/admin/users`
- Private categories, budgets, transactions per user
- Dashboard, analytics, budgets, filters, CSV export

## Project structure

```txt
backend/
  prisma/
    schema.prisma
    seed.ts
  src/
    lib/
      prisma.ts
      defaultCategories.ts
    middleware/
      auth.ts
      error.ts
    routes/
      auth.ts
      admin.ts
      categories.ts
      transactions.ts
      budgets.ts
      analytics.ts
    server.ts

frontend/
  src/
    app/
      login/page.tsx
      signup/page.tsx
      dashboard/page.tsx
      page.tsx
      layout.tsx
      globals.css
    components/
      auth/AuthCard.tsx
      dashboard/
        DashboardClient.tsx
        TopNav.tsx
        StatsGrid.tsx
        TransactionForm.tsx
        CategoryForm.tsx
        BudgetPanel.tsx
        AnalyticsCharts.tsx
        TransactionsTable.tsx
        FeatureGrid.tsx
      ui/
        Card.tsx
        Input.tsx
        Select.tsx
    providers/AuthProvider.tsx
    lib/api.ts
    lib/format.ts
    types/index.ts
    proxy.ts
```

## Backend setup

```powershell
cd backend
Copy-Item .env.example .env
notepad .env
npm install
npx prisma generate
npx prisma migrate dev --name auth_component_structure
npm run seed
npm run dev
```

If your old database already has old tables and migration fails during development, reset it:

```powershell
npx prisma migrate reset --force
npm run dev
```

Demo login after seed:

```txt
Email: demo@spendwise.com
Password: 123456
```

## Frontend setup

```powershell
cd frontend
Copy-Item .env.example .env.local
notepad .env.local
npm install
npm run dev
```

Frontend `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Open:

```txt
http://localhost:3000/login
```
live Demo :
```txt
https://expense-tracker-five-lemon-35.vercel.app
```
