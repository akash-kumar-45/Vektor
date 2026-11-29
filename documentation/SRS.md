# Software Requirements Specification (SRS)
## VEKTOR — AI-Powered Tech Career Operating System

**Version:** 1.0  
**Date:** November 29, 2026  
**Prepared For:** Hackathon Evaluation & Technical Documentation  

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, non-functional, architectural, and interface requirements for **Vektor**, a full-stack web application designed to help students and early-career technologists navigate technology careers through AI-driven skill-gap analysis, phased weekly roadmaps, project blueprints, and persistent AI mentorship.

### 1.2 Scope
Vektor addresses career ambiguity and unstructured learning in the technology sector. Users input their educational background, current technical skills, areas of interest, target tech role (or select *"Not sure"*), weekly study availability, and target timeline. The system uses Google Gemini models to generate a structured, persistent career blueprint stored in MongoDB Atlas. Users can interact with their roadmap, track task and project completion, prepare for technical interviews, and converse with a context-aware AI Tech Mentor whose chat history persists across sessions.

### 1.3 Target Audience
- Undergraduate and graduate computer science / IT students
- Self-taught developers and career switchers entering technology
- Hackathon judges and technical evaluators

---

## 2. Overall Description

### 2.1 Product Perspective
Vektor is a standalone, cloud-native web application built on the **Next.js 16 (App Router)** framework. It combines server-side API route handlers, MongoDB Atlas persistence, JWT-based authentication, and resilient multi-key/multi-model Google Gemini API integration.

### 2.2 User Classes & Characteristics
1. **Guest User (Unauthenticated):** Can immediately generate a complete tech career plan, view their interactive dashboard, check off tasks/projects, and chat with the AI Mentor without creating an account.
2. **Registered User (Authenticated):** Inherits all Guest capabilities plus automatic syncing of all generated career plans to their account, a **"Your Saved Career Plans"** dashboard strip on the home page, smart name pre-filling, and quick navigation back to their active roadmap.

### 2.3 Operating Environment
- **Client:** Modern desktop and mobile web browsers (Chrome, Brave, Firefox, Edge, Safari)
- **Server / Runtime:** Node.js 20+ (Next.js 16 App Router deployed on Vercel)
- **Database:** MongoDB Atlas (Cloud NoSQL)
- **AI Provider:** Google Gemini API (`@google/genai`)

---

## 3. Functional Requirements

### 3.1 User Authentication & Session Management
- **FR-1.1:** Users shall be able to register an account using Full Name, Email, and Password (minimum 6 characters). Passwords must be hashed using `bcryptjs` before storage.
- **FR-1.2:** Users shall be able to sign in and sign out via HTTP-only, `SameSite=Lax` JWT cookies (`vektor_token`, 7-day expiry).
- **FR-1.3:** Authentication shall be strictly optional; unauthenticated users must be able to generate and use career plans without friction.
- **FR-1.4:** Authenticated users shall see their saved career plans with real-time completion percentages on the landing page, plus a **"Return to Roadmap"** button in the navbar.

### 3.2 Tech Profile Intake & Career Plan Generation
- **FR-2.1:** The landing page shall be divided into two distinct sections: a Hero overview section and a Tech Profile builder form.
- **FR-2.2:** The form shall collect Name (auto-filled for logged-in users with a *"Change Name"* toggle), Education/Background, Target Tech Role (with quick-select pills), Experience Level (custom dropdown), Current Tech Skills, Areas of Interest (searchable multi-select dropdown with 24 tech domains), Weekly Study Hours (4–30 hrs/week), and Target Timeline (4–24 weeks).
- **FR-2.3:** Upon submission, `POST /api/plan/generate` shall invoke Gemini with strict JSON schema instructions to generate:
  - 3 Best-Fit Tech Role matches with match scores, reasoning, and INR salary ranges
  - 6 Skill Gaps with current level, required level, priority (`High`, `Medium`, `Low`), and category
  - 4 Roadmap Phases evenly dividing the target timeline, with 5–6 actionable tasks per phase
  - 3 Portfolio Project Blueprints (Beginner, Intermediate, Advanced) with tech stacks and key features
  - 4 Targeted Technical Interview Q&As with hints and model answers
- **FR-2.4:** The generated plan shall be saved in MongoDB Atlas and the user redirected to `/dashboard/[id]`.

### 3.3 Interactive Career Dashboard
- **FR-3.1 (Overview & Gaps):** Displays a Recharts Skill-Gap Radar chart comparing current proficiency vs. target standards, aligned priority skill-gap progress bars, and the 3 recommended tech roles.
- **FR-3.2 (Roadmap):** Displays all 4 phases with checkable tasks, resource references, and estimated hours. Toggling any task persists immediately via `PATCH /api/plan/[id]` and updates overall progress percentage.
- **FR-3.3 (Projects & Prep):** Displays 3 project blueprints with completion toggles (`PATCH /api/plan/[id]`) and an expandable accordion for technical interview preparation.
- **FR-3.4 (Persistent AI Tech Mentor):** Provides a chat interface initialized with the user's career plan context. Every user message and AI reply is persisted to MongoDB (`mentorHistory`) under the plan's ID via `POST /api/mentor`.
- **FR-3.5 (Navigation & Layout):** Desktop sidebar shall remain fixed at viewport height (`h-screen sticky top-0`) while main content scrolls independently, with seamless two-way navigation between Home (`/`) and the active Dashboard (`/dashboard/[id]`).

---

## 4. Non-Functional Requirements

### 4.1 Resilience & Fault Tolerance
- **NFR-1.1:** `src/lib/gemini.ts` shall implement automatic multi-key (`GEMINI_API_KEY`, `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`) and multi-model (`gemini-3.5-flash-lite` → `gemini-2.5-flash` → `gemini-2.5-flash-lite`) fallback loops to prevent downtime from API rate limits or transient 503 errors.
- **NFR-1.2:** MongoDB connections shall be cached globally across hot reloads and serverless invocations to prevent connection exhaustion.

### 4.2 Performance & Usability
- **NFR-2.1:** The UI shall use a compact 14px base scale with a high-contrast Midnight Navy (`#07112b`), Royal Cobalt (`#1d39c4`), Periwinkle (`#6b8eff`), and Ice Blue (`#a9d6ff`) design system.
- **NFR-2.2:** Task and project completion toggles shall use optimistic UI updates for zero perceived latency.
- **NFR-2.3:** The application shall be fully responsive across desktop, tablet, and mobile viewports.

### 4.3 Security
- **NFR-3.1:** All secrets (`MONGODB_URI`, `GEMINI_API_KEY*`, `JWT_SECRET`) shall be stored strictly in environment variables (`.env.local` locally, Vercel Environment Variables in production) and excluded from version control via `.gitignore`.
- **NFR-3.2:** Auth tokens shall be stored in `httpOnly` cookies to mitigate XSS token theft.

---

## 5. System Architecture & Data Models

### 5.1 Core API Endpoints
| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Register user, hash password, set JWT cookie |
| `/api/auth/login` | `POST` | Verify credentials, set JWT cookie |
| `/api/auth/logout` | `POST` | Clear JWT cookie |
| `/api/auth/me` | `GET` | Return currently authenticated user payload |
| `/api/plans` | `GET` | Fetch all saved career plans for logged-in user |
| `/api/plan/generate` | `POST` | Generate AI career plan and save to MongoDB |
| `/api/plan/[id]` | `GET` / `PATCH` | Fetch plan by ID or update task/project completion |
| `/api/mentor` | `POST` | Generate context-aware AI Mentor reply & persist to DB |

### 5.2 Database Collections (MongoDB / Mongoose)
- **`users`**: `_id`, `name`, `email` (unique, indexed), `passwordHash`, `createdAt`, `updatedAt`
- **`careerplans`**: `_id`, `userId` (optional, indexed), `studentName`, `education`, `interests[]`, `currentSkills[]`, `targetRole`, `experienceLevel`, `weeklyHours`, `timelineWeeks`, `recommendedRoles[]`, `skillGaps[]`, `roadmap[]`, `projects[]`, `interviewPrep[]`, `mentorHistory[]`, `createdAt`, `updatedAt`

---

## 6. Future Scope
- **Dynamic Roadmap Recalibration:** Automatically adjust upcoming weekly tasks based on completed projects and AI Mentor mock-interview performance.
- **GitHub Profile Integration:** Automatically extract current technical skills from a user's public GitHub repositories.
- **Live Job Market Benchmarking:** Pull real-time hiring trends and verified clickable learning links via external APIs.