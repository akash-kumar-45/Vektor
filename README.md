<div align="center">

# 🧭 Vektor

### AI-Powered Tech Career Operating System

**Turn tech career confusion into a concrete, adaptive weekly roadmap.**

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

[🎥 Demo Video](#-demo--links) · [🌐 Live App](#-demo--links) · [📄 SRS](documentation/SRS.md) · [🚀 Setup](#-local-setup)

</div>

---

## 📑 Table of Contents

- [Demo & Links](#-demo--links)
- [The Problem & Solution](#-the-problem--solution)
- [Key Features](#-key-features)
- [Tech Stack](#️-tech-stack)
- [AI Tools & Services Disclosure](#-ai-tools-apis--third-party-services-disclosure)
- [Project Structure](#-project-structure)
- [Local Setup](#-local-setup)
- [Future Scope](#-future-scope)

---

## 🎥 Demo & Links

| Resource | Link |
| :-- | :-- |
| 🎬 **Working Demo Video (Google Drive)** | [Watch Demo Video](https://drive.google.com/file/d/1gyF2P-qTkmVohDX7IdTeC3FAjYsoosRF/view?usp=sharing) |
| 🌐 **Live Deployment (Vercel)** | [Launch Vektor](https://vektor-omega-nine.vercel.app/) |
| 📄 **Software Requirements Specification** | [`documentation/SRS.md`](documentation/SRS.md) |

---

## 💡 The Problem & Solution

### ❌ The Problem
Students and early-career developers often get stuck in **tutorial hell**: guessing at hiring expectations and following generic roadmaps that ignore their current skills and weekly availability.

### ✅ The Solution
**Vektor** is an AI-powered Technology Career Navigator. It takes your:

- 🎓 Educational background
- 🧰 Current tech stack
- ❤️ Areas of interest
- 🎯 Target role (or *"Not sure"*)
- ⏱️ Weekly study hours
- 📅 Timeline

…and generates a **persistent, actionable career blueprint** tailored to you.

---

## ✨ Key Features

| | Feature | Description |
| :-: | :-- | :-- |
| 📡 | **Visual Skill-Gap Radar** | Compares your current skill levels against real engineering hiring standards across core competencies. |
| 🎯 | **Best-Fit Role Matches** | Suggests top tech roles with match scores, fit reasoning, and typical compensation ranges. |
| 🗺️ | **4-Phase Actionable Roadmap** | Splits your timeline into 4 phases with 5–6 checkable tasks each, plus learning resources and estimated hours. |
| 🛠️ | **Portfolio Project Blueprints** | Beginner, Intermediate, and Advanced project ideas to build a standout portfolio. |
| 🎤 | **Interview Prep** | Technical interview Q&As with hints and model answers. |
| 🤖 | **Persistent AI Tech Mentor** | Context-aware mentor chat for mock interviews and career guidance, saved to MongoDB under each plan ID. |
| 🔐 | **Optional Accounts & Multi-Plan Sync** | Guests and judges can generate plans instantly with zero friction; signed-in users can save multiple roadmaps and jump back in anytime. |

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :-- | :-- |
| **Frontend** | Next.js 16 (App Router), React, TypeScript, Tailwind CSS, Recharts, Lucide Icons |
| **Backend** | Next.js Route Handlers, JWT Authentication (`jsonwebtoken`, `bcryptjs`, HTTP-only cookies) |
| **Database** | MongoDB Atlas with Mongoose ODM |
| **AI Engine** | Google Gemini API (`@google/genai`) with multi-key and multi-model fallback handling |

**Gemini model fallback chain:**

```text
gemini-3.5-flash-lite  →  gemini-2.5-flash  →  gemini-2.5-flash-lite
```

---

## 🤖 AI Tools, APIs & Third-Party Services Disclosure

| Service | Models / Usage | Purpose |
| :-- | :-- | :-- |
| **Google Gemini API** | `gemini-3.5-flash-lite`, `gemini-2.5-flash`, `gemini-2.5-flash-lite` | Generates structured career roadmaps, skill-gap assessments, project blueprints, interview prep questions, and AI Mentor responses. |
| **MongoDB Atlas** | Cloud database | Stores user accounts, career plans, task/project completion states, and AI Mentor chat history. |
| **Vercel** | Cloud hosting | Deployment platform. |

---

## 📁 Project Structure

```text
Vektor/
├── documentation/
│   └── SRS.md                # Software Requirements Specification
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/         # Signup, login, logout (JWT)
│   │   │   ├── mentor/       # AI Mentor chat endpoints
│   │   │   ├── plan/         # Plan generation & updates
│   │   │   └── plans/        # List/manage saved plans
│   │   ├── dashboard/[id]/   # Per-plan dashboard
│   │   ├── layout.tsx
│   │   └── page.tsx          # Landing & onboarding
│   ├── components/           # Reusable UI components
│   ├── lib/                  # Gemini client, DB connection, helpers
│   └── models/               # Mongoose schemas
└── README.md
```

---

## 🚀 Local Setup

### 1️⃣ Clone the repository

```bash
git clone [https://github.com/akash-kumar-45/Vektor.git](https://github.com/akash-kumar-45/Vektor.git)
cd Vektor
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Configure environment variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_primary_gemini_api_key
GEMINI_API_KEY_2=your_optional_second_gemini_api_key
GEMINI_API_KEY_3=your_optional_third_gemini_api_key
JWT_SECRET=your_random_jwt_secret
```

| Variable | Required | Description |
| :-- | :-: | :-- |
| `MONGODB_URI` | ✅ | MongoDB Atlas connection string |
| `GEMINI_API_KEY` | ✅ | Primary Gemini API key |
| `GEMINI_API_KEY_2` | ➖ | Optional fallback key |
| `GEMINI_API_KEY_3` | ➖ | Optional fallback key |
| `JWT_SECRET` | ✅ | Random secret used to sign auth tokens |

### 4️⃣ Run the development server

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser. 🎉

---

## 🔮 Future Scope

- [ ] **Adaptive Roadmap Adjustments:** Automatically refine upcoming tasks based on completed projects and mock-interview performance.
- [ ] **GitHub Skill Detection:** Pull current technical skills directly from a user's public GitHub repositories.
- [ ] **Live Role & Resource Sync:** Integrate real-time tech job requirements and verified learning links.

---

<div align="center">

**Built with ❤️ to help developers stop guessing and start growing.**

⭐ If you find Vektor useful, consider starring the repo!

</div>