"use client";

import { useEffect, useState, use, Suspense } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  Map,
  FolderGit2,
  MessageSquareCode,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Clock,
  Target,
  Loader2,
  ExternalLink,
} from "lucide-react";
import SkillRadar, { type SkillGapItem } from "@/components/SkillRadar";
import MentorChat, { type ChatMessage } from "@/components/MentorChat";

interface Task {
  id: string;
  title: string;
  resource: string;
  estimatedHours: number;
  completed: boolean;
}

interface RoadmapPhase {
  weekRange: string;
  focus: string;
  milestone: string;
  tasks: Task[];
}

interface Project {
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  description: string;
  techStack: string[];
  keyFeatures: string[];
  completed: boolean;
}

interface InterviewQ {
  question: string;
  topic: string;
  hint: string;
  sampleAnswer: string;
}

interface CareerPlanData {
  _id: string;
  studentName: string;
  education: string;
  interests: string[];
  currentSkills: string[];
  targetRole: string;
  experienceLevel: string;
  weeklyHours: number;
  timelineWeeks: number;
  recommendedRoles: {
    title: string;
    matchScore: number;
    reason: string;
    avgSalary: string;
  }[];
  skillGaps: SkillGapItem[];
  roadmap: RoadmapPhase[];
  projects: Project[];
  interviewPrep: InterviewQ[];
  mentorHistory?: ChatMessage[];
}

type TabKey = "overview" | "roadmap" | "projects" | "mentor";

function DashboardContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [plan, setPlan] = useState<CareerPlanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [openQuestionIdx, setOpenQuestionIdx] = useState<number | null>(null);

  useEffect(() => {
    async function loadPlan() {
      try {
        const res = await fetch(`/api/plan/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load plan.");
        setPlan(data.plan);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    }
    loadPlan();
  }, [id]);

  async function toggleTask(taskId: string, currentVal: boolean) {
    if (!plan) return;
    const nextVal = !currentVal;

    setPlan({
      ...plan,
      roadmap: plan.roadmap.map((phase) => ({
        ...phase,
        tasks: phase.tasks.map((t) =>
          t.id === taskId ? { ...t, completed: nextVal } : t
        ),
      })),
    });

    await fetch(`/api/plan/${plan._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "toggleTask", taskId, completed: nextVal }),
    });
  }

  async function toggleProject(projectIndex: number, currentVal: boolean) {
    if (!plan) return;
    const nextVal = !currentVal;

    setPlan({
      ...plan,
      projects: plan.projects.map((p, idx) =>
        idx === projectIndex ? { ...p, completed: nextVal } : p
      ),
    });

    await fetch(`/api/plan/${plan._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "toggleProject",
        projectIndex,
        completed: nextVal,
      }),
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#07112b] text-[#a9d6ff]/70">
        <Loader2 className="h-5 w-5 animate-spin text-[#6b8eff]" />
        <p className="mt-2.5 font-mono text-[11px] uppercase tracking-widest">
          Loading workspace...
        </p>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#07112b] px-6 text-center">
        <p className="text-xs text-rose-400">{error || "Plan not found."}</p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#1e3268] bg-[#0b193d] px-3.5 py-2 text-xs font-medium text-[#a9d6ff] hover:border-[#6b8eff]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
      </div>
    );
  }

  const allTasks = plan.roadmap.flatMap((p) => p.tasks);
  const completedTasks = allTasks.filter((t) => t.completed).length;
  const progressPct =
    allTasks.length > 0 ? Math.round((completedTasks / allTasks.length) * 100) : 0;

  const navItems: { key: TabKey; label: string; icon: typeof LayoutGrid }[] = [
    { key: "overview", label: "Overview & Gaps", icon: LayoutGrid },
    { key: "roadmap", label: "Roadmap", icon: Map },
    { key: "projects", label: "Projects & Prep", icon: FolderGit2 },
    { key: "mentor", label: "AI Mentor", icon: MessageSquareCode },
  ];

  return (
    <div className="flex min-h-screen bg-[#07112b] text-[#e8f1ff]">
      {/* Left Sidebar (Desktop) */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between border-r border-[#1e3268] bg-[#0b193d] p-4 lg:flex">        <div>
          <Link href="/" className="flex items-center gap-2 px-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1d39c4] text-xs font-black text-white">
              V
            </div>
            <span className="text-sm font-bold tracking-tight text-white">
              VEKTOR
            </span>
            <span className="rounded border border-[#6b8eff]/30 bg-[#1d39c4]/20 px-1.5 py-0.5 font-mono text-[9px] text-[#a9d6ff]">
              OS
            </span>
          </Link>

          <div className="mt-7 space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    active
                      ? "bg-[#1d39c4] text-white shadow-sm"
                      : "text-[#a9d6ff]/75 hover:bg-[#1d39c4]/20 hover:text-white"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Student Card */}
        <div className="rounded-xl border border-[#1e3268] bg-[#07112b] p-3">
          <div className="flex items-center justify-between">
            <span className="truncate text-xs font-semibold text-white">
              {plan.studentName}
            </span>
            <span className="font-mono text-[10px] font-bold text-[#6b8eff]">
              {progressPct}%
            </span>
          </div>
          <p className="mt-0.5 truncate text-[10px] text-[#a9d6ff]/60">
            {plan.targetRole}
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0b193d]">
            <div
              className="h-full rounded-full bg-[#6b8eff] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <Link
            href="/"
            className="mt-2.5 block text-center font-mono text-[10px] text-[#a9d6ff]/60 transition hover:text-[#a9d6ff]"
          >
            + New Career Plan
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        {/* Mobile Nav */}
        <header className="flex items-center justify-between border-b border-[#1e3268] bg-[#0b193d] px-4 py-2.5 lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-[#1d39c4] text-xs font-black text-white">
              V
            </div>
            <span className="text-xs font-bold text-white">VEKTOR</span>
          </Link>
          <div className="flex gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                  activeTab === item.key
                    ? "bg-[#1d39c4] text-white"
                    : "text-[#a9d6ff]/75"
                }`}
              >
                {item.label.split(" ")[0]}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-7">
          <div className="mb-4">
  <Link
    href="/"
    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1e3268] bg-[#0b193d] px-3 py-1.5 font-mono text-[11px] text-[#a9d6ff] transition hover:border-[#6b8eff] hover:text-white"
  >
    <ArrowLeft className="h-3 w-3" />
    Back to Home
  </Link>
</div>
          {/* Top Header */}
          <div className="mb-6 flex flex-col justify-between gap-3 border-b border-[#1e3268] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#6b8eff]">
                Active Career Track
              </p>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl">
                {plan.targetRole}
              </h1>
              <p className="mt-0.5 text-xs text-[#a9d6ff]/70">
                {plan.studentName} &middot; {plan.education}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border border-[#1e3268] bg-[#0b193d] px-2.5 py-1 font-mono text-[11px] text-[#a9d6ff]">
                <Clock className="h-3 w-3 text-[#6b8eff]" />
                {plan.weeklyHours}h/wk &middot; {plan.timelineWeeks} wks
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-[#1e3268] bg-[#0b193d] px-2.5 py-1 font-mono text-[11px] text-[#a9d6ff]">
                <Target className="h-3 w-3 text-[#6b8eff]" />
                {completedTasks}/{allTasks.length} tasks
              </div>
            </div>
          </div>

          {/* TAB 1: OVERVIEW & SKILL GAPS */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="rounded-xl border border-[#1e3268] bg-[#0b193d] p-4 lg:col-span-6">
                  <h2 className="mb-2 text-xs font-semibold text-white">
                    Skill-Gap Radar
                  </h2>
                  <SkillRadar data={plan.skillGaps} />
                </div>

                <div className="rounded-xl border border-[#1e3268] bg-[#0b193d] p-4 lg:col-span-6">
  <h2 className="mb-3.5 text-xs font-semibold text-white">
    Priority Skill Gaps
  </h2>
  <div className="space-y-3.5">
    {plan.skillGaps.map((gap) => (
      <div key={gap.skill}>
        <div className="mb-1.5 flex items-start justify-between gap-3 text-[11px]">
          <span className="min-w-0 flex-1 font-medium leading-snug text-[#e8f1ff]">
            {gap.skill}
          </span>
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-medium ${
                gap.priority === "High"
                  ? "bg-rose-500/15 text-rose-300"
                  : gap.priority === "Medium"
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-[#1d39c4]/30 text-[#a9d6ff]"
              }`}
            >
              {gap.priority}
            </span>
            <span className="w-11 text-right font-mono text-[10px] text-[#a9d6ff]/75">
              {gap.currentLevel} / {gap.requiredLevel}
            </span>
          </div>
        </div>
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#07112b]">
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-[#a9d6ff]/30"
            style={{ width: `${gap.requiredLevel}%` }}
          />
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-[#6b8eff]"
            style={{ width: `${gap.currentLevel}%` }}
          />
        </div>
      </div>
    ))}
  </div>
</div>
              </div>

              {/* Recommended Career Paths */}
              <div>
                <h2 className="mb-2.5 font-mono text-[10px] uppercase tracking-widest text-[#6b8eff]">
                  Best-Fit Career Matches
                </h2>
                <div className="grid gap-3.5 sm:grid-cols-3">
                  {plan.recommendedRoles.map((role) => (
                    <div
                      key={role.title}
                      className="flex flex-col justify-between rounded-xl border border-[#1e3268] bg-[#0b193d] p-4 transition hover:border-[#6b8eff]"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold text-[#6b8eff]">
                            {role.matchScore}% MATCH
                          </span>
                          <span className="font-mono text-[10px] text-[#a9d6ff]/65">
                            {role.avgSalary}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-semibold text-white">
                          {role.title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#a9d6ff]/75">
                          {role.reason}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INTERACTIVE ROADMAP */}
          {activeTab === "roadmap" && (
            <div className="space-y-4">
              {plan.roadmap.map((phase, idx) => {
                const phaseDone = phase.tasks.filter((t) => t.completed).length;
                return (
                  <div
                    key={phase.weekRange}
                    className="rounded-xl border border-[#1e3268] bg-[#0b193d] p-5"
                  >
                    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#1e3268] pb-3.5">
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase text-[#6b8eff]">
                          Phase 0{idx + 1} &middot; {phase.weekRange}
                        </span>
                        <h3 className="mt-0.5 text-base font-semibold text-white">
                          {phase.focus}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#a9d6ff]/75">
                          Milestone: {phase.milestone}
                        </p>
                      </div>
                      <span className="rounded-md border border-[#1e3268] bg-[#07112b] px-2.5 py-1 font-mono text-[11px] text-[#a9d6ff]">
                        {phaseDone}/{phase.tasks.length} done
                      </span>
                    </div>

                    <div className="space-y-2">
                      {phase.tasks.map((task) => (
                        <button
                          key={task.id}
                          onClick={() => toggleTask(task.id, task.completed)}
                          className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition ${
                            task.completed
                              ? "border-[#6b8eff]/30 bg-[#1d39c4]/15"
                              : "border-[#1e3268] bg-[#07112b]/70 hover:border-[#6b8eff]/60"
                          }`}
                        >
                          <div
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                              task.completed
                                ? "border-[#6b8eff] bg-[#1d39c4] text-white"
                                : "border-[#1e3268] bg-[#0b193d]"
                            }`}
                          >
                            {task.completed && (
                              <Check className="h-3 w-3 stroke-[3]" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p
                              className={`text-xs font-medium ${
                                task.completed
                                  ? "text-[#a9d6ff]/45 line-through"
                                  : "text-[#e8f1ff]"
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-[10px] text-[#a9d6ff]/60">
                              <span className="inline-flex items-center gap-1">
                                <ExternalLink className="h-2.5 w-2.5" />
                                {task.resource}
                              </span>
                              <span>~{task.estimatedHours} hrs</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: PROJECTS & INTERVIEW PREP */}
          {activeTab === "projects" && (
            <div className="space-y-7">
              <div>
                <h2 className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#6b8eff]">
                  Portfolio Project Blueprints
                </h2>
                <div className="grid gap-3.5 md:grid-cols-3">
                  {plan.projects.map((proj, idx) => (
                    <div
                      key={proj.title}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                        proj.completed
                          ? "border-[#6b8eff]/50 bg-[#1d39c4]/15"
                          : "border-[#1e3268] bg-[#0b193d]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded border border-[#1e3268] bg-[#07112b] px-2 py-0.5 font-mono text-[9px] uppercase text-[#a9d6ff]">
                            {proj.difficulty}
                          </span>
                          <button
                            onClick={() => toggleProject(idx, proj.completed)}
                            className={`font-mono text-[10px] font-medium ${
                              proj.completed
                                ? "text-[#6b8eff]"
                                : "text-[#a9d6ff]/60 hover:text-white"
                            }`}
                          >
                            {proj.completed ? "Completed ✓" : "Mark Built"}
                          </button>
                        </div>

                        <h3 className="mt-2.5 text-sm font-semibold text-white">
                          {proj.title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#a9d6ff]/75">
                          {proj.description}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1">
                          {proj.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded bg-[#07112b] px-2 py-0.5 font-mono text-[9px] text-[#a9d6ff]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <ul className="mt-3 space-y-1 border-t border-[#1e3268] pt-2.5 text-[11px] text-[#a9d6ff]/75">
                          {proj.keyFeatures.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#6b8eff]" />
                              {feat}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interview Prep Accordion */}
              <div>
                <h2 className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#6b8eff]">
                  Targeted Interview / Viva Prep
                </h2>
                <div className="space-y-2">
                  {plan.interviewPrep.map((item, idx) => {
                    const isOpen = openQuestionIdx === idx;
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#1e3268] bg-[#0b193d]"
                      >
                        <button
                          onClick={() =>
                            setOpenQuestionIdx(isOpen ? null : idx)
                          }
                          className="flex w-full items-center justify-between gap-4 p-3.5 text-left"
                        >
                          <div>
                            <span className="font-mono text-[9px] uppercase text-[#6b8eff]">
                              {item.topic}
                            </span>
                            <p className="mt-0.5 text-xs font-medium text-white">
                              {item.question}
                            </p>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[#a9d6ff]/60" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#a9d6ff]/60" />
                          )}
                        </button>

                        {isOpen && (
                          <div className="space-y-2 border-t border-[#1e3268] bg-[#07112b]/70 p-3.5 text-[11px] leading-relaxed">
                            <p className="text-[#a9d6ff]/75">
                              <span className="font-semibold text-white">
                                Hint:{" "}
                              </span>
                              {item.hint}
                            </p>
                            <p className="text-[#e8f1ff]">
                              <span className="font-semibold text-[#6b8eff]">
                                Model Answer:{" "}
                              </span>
                              {item.sampleAnswer}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AI MENTOR */}
          {activeTab === "mentor" && (
            <MentorChat
              planId={plan._id}
              initialHistory={plan.mentorHistory || []}
              planContext={{
                studentName: plan.studentName,
                education: plan.education,
                targetRole: plan.targetRole,
                currentSkills: plan.currentSkills,
                skillGaps: plan.skillGaps,
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function DashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#07112b] text-[#a9d6ff]/70">
          <Loader2 className="h-5 w-5 animate-spin text-[#6b8eff]" />
          <p className="mt-2.5 font-mono text-[11px] uppercase tracking-widest">
            Loading workspace...
          </p>
        </div>
      }
    >
      <DashboardContent params={params} />
    </Suspense>
  );
}