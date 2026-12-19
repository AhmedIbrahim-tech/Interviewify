# Interviewify

<p align="center">
  <img src="Frontend/public/images/interviewify-banner.png" alt="Interviewify - .NET Core Interview Prep" width="720" />
</p>

**Interviewify** is a full-stack interview preparation platform for .NET Core developers. It helps candidates master technical interviews and gives companies a structured way to browse categories, subcategories, and curated Q&A.

---

## About the Project

Interviewify combines a **.NET Core Web API** backend with a **Next.js** frontend to deliver:

- **Categories & subcategories** — Organize topics (e.g. C# Mastery, ASP.NET Core, Entity Framework Core).
- **Curated questions & answers** — Technical interview Q&A with model answers.
- **User accounts & dashboard** — JWT-based auth, profile, and admin-style management.
- **Responsive UI** — Modern light and dark themes with Tailwind CSS.

---

## Features

| Feature | Description |
|--------|-------------|
| **Categories** | Manage high-level topics (C#, ASP.NET Core, EF Core, etc.). |
| **Subcategories** | Fine-grained topics under each category. |
| **Questions** | CRUD for interview questions with title and answer. |
| **Auth** | Login, refresh token, logout; JWT Bearer. |
| **Account** | Profile, change password, optional profile picture. |
| **Dashboard** | Admin UI for categories, subcategories, questions, users, settings. |
| **Public pages** | Browse categories and questions without auth. |

---

## Tech Stack

| Layer | Stack |
|-------|--------|
| **Backend** | ASP.NET Core, Entity Framework Core, SQL Server, JWT |
| **Frontend** | Next.js 16, React 19, TypeScript, Redux Toolkit, Tailwind CSS |
| **Auth** | JWT access + refresh tokens, Bearer scheme |

---

## Project Structure

```
Interviewify/
├── Backend/
│   ├── API/                 # ASP.NET Core Web API (controllers, Program.cs)
│   ├── Application/         # CQRS handlers, DTOs, validators, interfaces
│   ├── Domain/              # Domain entities (User, Category, SubCategory, Question, etc.)
│   ├── Infrastructure/      # EF Core DbContext, repositories, JWT service, file uploads
│   ├── Tests/               # Backend integration & unit tests
│   ├── Interviewify.slnx    # .NET solution file
│   └── Dockerfile           # Backend container definition
└── Frontend/                # Next.js app (app, modules, shared, store, lib)
```

---

## Screenshots & Walkthrough

### Home / Landing

The landing page lists categories and subcategories so users can start their .NET Core interview prep.

![Home / categories](Frontend/public/images/home-categories.png)

*Add a screenshot of the home page and save it as `Frontend/public/images/home-categories.png`.*

---

### Dashboard

Admins can manage categories, subcategories, questions, and users from the dashboard.

![Dashboard](Frontend/public/images/dashboard.png)

*Add a screenshot of the dashboard and save it as `Frontend/public/images/dashboard.png`.*

---

### Categories & Questions

Drill down from a category to subcategories, then view and practice questions with answers.

![Categories and questions](Frontend/public/images/categories-questions.png)

*Add a screenshot of category/subcategory/questions flow and save it as `Frontend/public/images/categories-questions.png`.*

---

## Getting Started

### Prerequisites

- .NET 10 SDK  
- Node.js 20+ and pnpm  
- SQL Server / LocalDB (or use existing connection string)

### Backend (API)

1. Open `Backend/Interviewify.slnx` and set **API** as the startup project.
2. Update `Backend/API/appsettings.json` (or `appsettings.Development.json`):
   - `ConnectionStrings:DefaultConnection` — your SQL Server connection.
   - `Jwt:Key` — a secure key (min 32 characters) for production.
3. Migrations live in `Backend/Infrastructure` and run automatically at startup (`MigrateAsync`).
4. Run the API (`dotnet run --project Backend/API`).

### Frontend

```bash
cd Frontend
pnpm install
pnpm dev
```

Open the URL shown (e.g. `http://localhost:3000`).

### Optional: Add your own screenshots

Place images in `Frontend/public/images/` and reference them in this README, for example:

- `Frontend/public/images/home-categories.png` — home page
- `Frontend/public/images/dashboard.png` — dashboard
- `Frontend/public/images/categories-questions.png` — categories/questions flow

---

## API Overview

| Area | Base path | Notes |
|------|-----------|--------|
| Categories | `api/categories` | List, get by id |
| Subcategories | `api/subcategories` | By category, by id |
| Questions | `api/questions` | By subcategory, by id |
| Auth | `api/auth` | login, refresh, logout |
| Users | `api/users` | CRUD, toggle status (admin) |
| Account | `api/account` | profile, change-password |
| Uploads | `api/uploads` | e.g. profile pictures |

Use **Bearer {token}** in the `Authorization` header for protected endpoints.
