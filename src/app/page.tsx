"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowDown,
  Loader2,
  Clock,
  Target,
  Layers,
  Sparkles,
  LogIn,
  LogOut,
  FolderKanban,
  ChevronDown,
  Check,
  Search,
  X,
  Pencil,
} from "lucide-react";
import AuthModal, { type AuthUser } from "@/components/AuthModal";

interface SavedPlanSummary {
  _id: string;
  studentName: string;
  targetRole: string;
  education: string;
  roadmap: { tasks: { completed: boolean }[] }[];
}

const QUICK_CAREERS = [
  "Not sure",
  "Full Stack Developer",
  "AI / ML Engineer",
  "Data Scientist",
  "Backend Engineer",
  "Frontend Engineer",
  "Cloud / DevOps Engineer",
  "Cybersecurity Analyst",
  "Mobile App Developer",
];

const EXPERIENCE_OPTIONS = [
  {
    value: "Beginner",
    label: "Beginner",
    desc: "Just starting out or learning core fundamentals",
  },
  {
    value: "Intermediate",
    label: "Intermediate",
    desc: "Built a few projects and know the basics",
  },
  {
    value: "Advanced",
    label: "Advanced",
    desc: "Preparing for internships, placements, or senior roles",
  },
];

const TECH_INTERESTS = [
  "Artificial Intelligence & LLMs",
  "Machine Learning & Deep Learning",
  "Full Stack Web Development",
  "Frontend & UI Engineering",
  "Backend & API Architecture",
  "System Design & Distributed Systems",
  "Data Science & Analytics",
  "Data Engineering & Big Data",
  "Cloud Computing (AWS / GCP / Azure)",
  "DevOps, Docker & Kubernetes",
  "Cybersecurity & Ethical Hacking",
  "Mobile App Development (iOS / Android)",
  "UI / UX & Product Design",
  "Competitive Programming & DSA",
  "Blockchain & Web3",
  "Embedded Systems & IoT",
  "Game Development & Graphics",
  "AR / VR & Spatial Computing",
  "Computer Vision",
  "Natural Language Processing (NLP)",
  "QA, Testing & Automation",
  "Site Reliability Engineering (SRE)",
  "Database Engineering (SQL / NoSQL)",
  "Technical Product Management",
];

export default function HomePage() {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [savedPlans, setSavedPlans] = useState<SavedPlanSummary[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [lastPlanId, setLastPlanId] = useState<string | null>(null);

  const [studentName, setStudentName] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [education, setEducation] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [skillsInput, setSkillsInput] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Beginner");
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [timelineWeeks, setTimelineWeeks] = useState(12);

  // Custom dropdown states
  const [expOpen, setExpOpen] = useState(false);
  const [interestOpen, setInterestOpen] = useState(false);
  const [interestSearch, setInterestSearch] = useState("");

  const expRef = useRef<HTMLDivElement>(null);
  const interestRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (expRef.current && !expRef.current.contains(e.target as Node)) {
        setExpOpen(false);
      }
      if (
        interestRef.current &&
        !interestRef.current.contains(e.target as Node)
      ) {
        setInterestOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function fetchSavedPlans() {
    try {
      const res = await fetch("/api/plans");
      const data = await res.json();
      if (res.ok) setSavedPlans(data.plans || []);
    } catch {
      // Ignore silently
    }
  }

  useEffect(() => {
    async function loadSession() {
      try {
        const savedId = localStorage.getItem("vektor_last_plan_id");
if (savedId) setLastPlanId(savedId);
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setStudentName(data.user.name);
          fetchSavedPlans();
        }
      } catch {
        // Ignore silently
      }
    }
    loadSession();
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setSavedPlans([]);
    setStudentName("");
    setEditingName(false);
  }

  function toggleInterest(item: string) {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  }

  const filteredInterests = TECH_INTERESTS.filter((item) =>
    item.toLowerCase().includes(interestSearch.toLowerCase())
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const finalName = (studentName || user?.name || "").trim();

    if (!finalName || !education.trim()) {
      setError("Please enter your name and current education or background.");
      return;
    }

    setLoading(true);

    try {
      const currentSkills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: finalName,
          education: education.trim(),
          interests: selectedInterests,
          currentSkills,
          targetRole: targetRole.trim() || "Not sure",
          experienceLevel,
          weeklyHours,
          timelineWeeks,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      localStorage.setItem("vektor_last_plan_id", data.id);
      router.push(`/dashboard/${data.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to build career plan."
      );
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07112b] text-[#e8f1ff]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#1e3268]/80 bg-[#0b193d]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1d39c4] text-xs font-black text-white">
              V
            </div>
            <span className="text-sm font-bold tracking-tight text-white">
              VEKTOR
            </span>
            <span className="rounded border border-[#6b8eff]/30 bg-[#1d39c4]/20 px-1.5 py-0.5 font-mono text-[9px] text-[#a9d6ff]">
              TECH CAREER OS
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {user && lastPlanId && (
  <Link
    href={`/dashboard/${lastPlanId}`}
    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d39c4] px-3 py-1.5 font-mono text-[11px] font-semibold text-white transition hover:bg-[#2748e0]"
  >
    Return to Roadmap
    <ArrowRight className="h-3 w-3" />
  </Link>
)}
            {user ? (
              <>
                <span className="hidden font-mono text-[11px] text-[#a9d6ff]/80 sm:inline">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1e3268] bg-[#07112b] px-2.5 py-1.5 font-mono text-[11px] text-[#a9d6ff] transition hover:border-[#6b8eff]"
                >
                  <LogOut className="h-3 w-3" />
                  Logout
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#6b8eff]/40 bg-[#1d39c4]/25 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#a9d6ff] transition hover:bg-[#1d39c4]/45"
              >
                <LogIn className="h-3 w-3" />
                Sign In / Save Progress
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Saved Plans Strip */}
      {user && savedPlans.length > 0 && (
        <section className="border-b border-[#1e3268]/80 bg-[#0b193d]/50">
          <div className="mx-auto max-w-5xl px-5 py-4">
            <div className="mb-2.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#6b8eff]">
              <FolderKanban className="h-3.5 w-3.5" />
              Your Saved Career Plans ({savedPlans.length})
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {savedPlans.map((p) => {
                const tasks = p.roadmap?.flatMap((r) => r.tasks) || [];
                const done = tasks.filter((t) => t.completed).length;
                const pct =
                  tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

                return (
                  <Link
                    key={p._id}
                    href={`/dashboard/${p._id}`}
                    className="group flex flex-col justify-between rounded-lg border border-[#1e3268] bg-[#0b193d] p-3.5 transition hover:border-[#6b8eff]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-semibold text-white group-hover:text-[#a9d6ff]">
                          {p.targetRole}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#a9d6ff]/60">
                          {p.education}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-[#6b8eff]">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-[#07112b]">
                      <div
                        className="h-full rounded-full bg-[#6b8eff]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 1: HERO SECTION */}
      <section className="border-b border-[#1e3268]/70 bg-gradient-to-b from-[#0b193d] to-[#07112b]">
        <div className="mx-auto max-w-4xl px-5 py-16 text-center sm:py-20">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#6b8eff]/30 bg-[#1d39c4]/20 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#a9d6ff]">
            AI-Powered Technology Career Navigator
          </div>

          <h1 className="mx-auto mt-5 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Turn tech career confusion into a{" "}
            <span className="text-[#6b8eff]">concrete weekly plan.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#a9d6ff]/75">
            Stop jumping between random tutorials. Vektor analyzes your current
            tech stack, pinpoints your exact skill gaps, and builds an
            actionable roadmap tailored to your weekly schedule.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#build-plan"
              className="inline-flex items-center gap-2 rounded-lg bg-[#1d39c4] px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-[#1d39c4]/25 transition hover:bg-[#2748e0]"
            >
              Build My Tech Roadmap
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
            {!user && (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1e3268] bg-[#0b193d] px-5 py-2.5 text-xs font-semibold text-[#a9d6ff] transition hover:border-[#6b8eff]"
              >
                Create Free Account
              </button>
            )}
          </div>

          {/* 3 Compact Feature Cards */}
          <div className="mt-12 grid gap-3 text-left sm:grid-cols-3">
            {[
              {
                icon: Target,
                title: "Visual Skill-Gap Radar",
                desc: "Benchmark your current skills against real engineering hiring bars.",
              },
              {
                icon: Layers,
                title: "Detailed Weekly Roadmap",
                desc: "Checkable phase tasks, documentation links, and portfolio projects.",
              },
              {
                icon: Sparkles,
                title: "Persistent AI Tech Mentor",
                desc: "Practice mock technical interviews with saved chat history per plan.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[#1e3268]/80 bg-[#0b193d]/80 p-4"
              >
                <div className="mb-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[#1d39c4]/30 text-[#a9d6ff]">
                  <item.icon className="h-3.5 w-3.5" />
                </div>
                <h3 className="text-xs font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#a9d6ff]/70">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: SKILL & CAREER FILLING SECTION */}
      <section id="build-plan" className="mx-auto max-w-3xl px-5 py-14">
        <div className="mb-6 text-center">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#6b8eff]">
            Step 01 &middot; Your Tech Profile
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            Tell us your current skills &amp; target tech role
          </h2>
          <p className="mt-1 text-xs text-[#a9d6ff]/70">
            We&apos;ll generate a personalized skill-gap analysis, weekly
            roadmap, and project blueprints.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#1e3268] bg-[#0b193d] p-5 shadow-xl sm:p-7"
        >
          {error && (
            <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* Smart Name Banner (if logged in) OR Name Input */}
            {user && !editingName ? (
              <div className="flex items-center justify-between rounded-lg border border-[#1e3268] bg-[#07112b] px-3.5 py-2.5">
                <div className="text-xs">
                  <span className="text-[#a9d6ff]/65">Building roadmap for </span>
                  <span className="font-semibold text-white">
                    {studentName || user.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-[#6b8eff] transition hover:text-[#a9d6ff]"
                >
                  <Pencil className="h-3 w-3" />
                  Change Name
                </button>
              </div>
            ) : null}

            {/* Name (when not logged in OR editing) & Education */}
            <div
              className={`grid gap-3.5 ${
                !user || editingName ? "sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {(!user || editingName) && (
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
                      Your Name *
                    </label>
                    {user && editingName && (
                      <button
                        type="button"
                        onClick={() => setEditingName(false)}
                        className="font-mono text-[10px] text-[#6b8eff] hover:underline"
                      >
                        Done
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Akash Kumar"
                    className="w-full rounded-lg border border-[#1e3268] bg-[#07112b] px-3 py-2 text-xs text-white placeholder-[#a9d6ff]/35 outline-none transition focus:border-[#6b8eff]"
                    required
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
                  Education / Background *
                </label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. B.Tech IT 2nd Year, BCA, B.Sc CS, Self-taught..."
                  className="w-full rounded-lg border border-[#1e3268] bg-[#07112b] px-3 py-2 text-xs text-white placeholder-[#a9d6ff]/35 outline-none transition focus:border-[#6b8eff]"
                  required
                />
              </div>
            </div>

            {/* Target Role & Custom Experience Dropdown */}
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
                  Target Tech Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. AI / ML Engineer, Full Stack, Not sure..."
                  className="w-full rounded-lg border border-[#1e3268] bg-[#07112b] px-3 py-2 text-xs text-white placeholder-[#a9d6ff]/35 outline-none transition focus:border-[#6b8eff]"
                />
              </div>

              {/* Custom Experience Level Dropdown */}
              <div ref={expRef} className="relative">
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
                  Experience Level
                </label>
                <button
                  type="button"
                  onClick={() => setExpOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-lg border border-[#1e3268] bg-[#07112b] px-3 py-2 text-left text-xs text-white transition hover:border-[#6b8eff] focus:border-[#6b8eff]"
                >
                  <span>{experienceLevel}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#6b8eff] transition-transform ${
                      expOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {expOpen && (
                  <div className="absolute left-0 right-0 z-20 mt-1.5 overflow-hidden rounded-lg border border-[#1e3268] bg-[#07112b] shadow-2xl">
                    {EXPERIENCE_OPTIONS.map((opt) => {
                      const active = experienceLevel === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setExperienceLevel(opt.value);
                            setExpOpen(false);
                          }}
                          className={`flex w-full items-start justify-between gap-2 px-3 py-2.5 text-left transition ${
                            active
                              ? "bg-[#1d39c4]/30 text-white"
                              : "text-[#e8f1ff] hover:bg-[#0b193d]"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-semibold">{opt.label}</p>
                            <p className="text-[10px] text-[#a9d6ff]/65">
                              {opt.desc}
                            </p>
                          </div>
                          {active && (
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6b8eff]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Role Pills */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_CAREERS.map((career) => (
                <button
                  key={career}
                  type="button"
                  onClick={() => setTargetRole(career)}
                  className={`rounded-md border px-2 py-1 font-mono text-[10px] transition ${
                    targetRole === career
                      ? "border-[#6b8eff] bg-[#1d39c4]/40 text-white"
                      : "border-[#1e3268] bg-[#07112b] text-[#a9d6ff]/65 hover:border-[#6b8eff]/60 hover:text-[#a9d6ff]"
                  }`}
                >
                  {career}
                </button>
              ))}
            </div>

            {/* Current Skills */}
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
                Current Tech Skills (comma separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="e.g. Python, C++, HTML, CSS, JavaScript, Git, SQL..."
                className="w-full rounded-lg border border-[#1e3268] bg-[#07112b] px-3 py-2 text-xs text-white placeholder-[#a9d6ff]/35 outline-none transition focus:border-[#6b8eff]"
              />
            </div>

            {/* Custom Multi-Select Dropdown: Areas of Interest (24 Tech Options) */}
            <div ref={interestRef} className="relative">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
                Areas of Interest ({selectedInterests.length} selected)
              </label>
              <button
                type="button"
                onClick={() => setInterestOpen((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-lg border border-[#1e3268] bg-[#07112b] px-3 py-2 text-left text-xs text-white transition hover:border-[#6b8eff] focus:border-[#6b8eff]"
              >
                <span className="truncate text-[#a9d6ff]/80">
                  {selectedInterests.length > 0
                    ? `${selectedInterests.length} tech area${
                        selectedInterests.length > 1 ? "s" : ""
                      } selected`
                    : "Select your tech areas of interest..."}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-[#6b8eff] transition-transform ${
                    interestOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Selected Interest Chips */}
              {selectedInterests.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedInterests.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 rounded-md border border-[#6b8eff]/40 bg-[#1d39c4]/30 px-2 py-0.5 text-[10px] font-medium text-[#e8f1ff]"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => toggleInterest(item)}
                        className="text-[#a9d6ff]/70 hover:text-white"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Dropdown Menu */}
              {interestOpen && (
                <div className="absolute left-0 right-0 z-20 mt-1.5 overflow-hidden rounded-lg border border-[#1e3268] bg-[#07112b] shadow-2xl">
                  {/* Search Bar */}
                  <div className="flex items-center gap-2 border-b border-[#1e3268] px-3 py-2">
                    <Search className="h-3.5 w-3.5 text-[#6b8eff]" />
                    <input
                      type="text"
                      value={interestSearch}
                      onChange={(e) => setInterestSearch(e.target.value)}
                      placeholder="Search 24 tech domains..."
                      className="w-full bg-transparent text-xs text-white placeholder-[#a9d6ff]/40 outline-none"
                    />
                  </div>

                  {/* Scrollable Options */}
                  <div className="max-h-56 overflow-y-auto p-1.5">
                    {filteredInterests.length === 0 ? (
                      <p className="px-3 py-2 text-xs text-[#a9d6ff]/50">
                        No matching domains.
                      </p>
                    ) : (
                      filteredInterests.map((item) => {
                        const active = selectedInterests.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleInterest(item)}
                            className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition ${
                              active
                                ? "bg-[#1d39c4]/35 font-medium text-white"
                                : "text-[#a9d6ff]/80 hover:bg-[#0b193d] hover:text-white"
                            }`}
                          >
                            <span>{item}</span>
                            {active && (
                              <Check className="h-3.5 w-3.5 text-[#6b8eff]" />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sliders */}
            <div className="grid gap-4 rounded-lg border border-[#1e3268] bg-[#07112b] p-3.5 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 text-[#a9d6ff]/80">
                    <Clock className="h-3 w-3 text-[#6b8eff]" />
                    Weekly Study Time
                  </span>
                  <span className="font-mono font-bold text-[#a9d6ff]">
                    {weeklyHours}h / wk
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={30}
                  step={2}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full accent-[#6b8eff]"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-[#a9d6ff]/80">Target Timeline</span>
                  <span className="font-mono font-bold text-[#a9d6ff]">
                    {timelineWeeks} weeks
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={24}
                  step={4}
                  value={timelineWeeks}
                  onChange={(e) => setTimelineWeeks(Number(e.target.value))}
                  className="w-full accent-[#6b8eff]"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1d39c4] px-5 py-3 text-xs font-semibold text-white shadow-lg shadow-[#1d39c4]/25 transition hover:bg-[#2748e0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Architecting your personalized tech roadmap...
                </>
              ) : (
                <>
                  Generate My Tech Career Plan
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Auth Modal */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setStudentName(loggedInUser.name);
          setEditingName(false);
          fetchSavedPlans();
        }}
      />
    </main>
  );
}