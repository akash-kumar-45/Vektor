"use client";

import { useState } from "react";
import { BrainCircuit, CheckCircle2, XCircle, Loader2, RotateCcw } from "lucide-react";
import type { SkillGapItem } from "./SkillRadar";

interface Question {
  id: number;
  skill: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface Props {
  planId: string;
  targetRole: string;
  currentSkills: string[];
  skillGaps: SkillGapItem[];
  savedScore: number | null;
  onComplete: (score: number, updatedGaps: SkillGapItem[]) => void;
}

export default function DiagnosticQuiz({
  planId,
  targetRole,
  currentSkills,
  skillGaps,
  savedScore,
  onComplete,
}: Props) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ skill: string; isCorrect: boolean }[]>([]);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function startQuiz() {
    setLoading(true);
    setError("");
    setFinished(false);
    setAnswers([]);
    setCurrentIdx(0);
    setSelectedOption(null);

    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRole, currentSkills, skillGaps }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load quiz");
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start quiz.");
    } finally {
      setLoading(false);
    }
  }

  async function handleNext() {
    if (selectedOption === null) return;
    const q = questions[currentIdx];
    const isCorrect = selectedOption === q.correctIndex;
    const nextAnswers = [...answers, { skill: q.skill, isCorrect }];
    setAnswers(nextAnswers);

    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      setSaving(true);

      const correctCount = nextAnswers.filter((a) => a.isCorrect).length;
      const score = Math.round((correctCount / questions.length) * 100);

      const updatedGaps = skillGaps.map((gap) => {
        const match = nextAnswers.find(
          (a) => a.skill.toLowerCase() === gap.skill.toLowerCase()
        );
        if (!match) return gap;
        const delta = match.isCorrect ? 15 : -10;
        const adjusted = Math.max(10, Math.min(95, gap.currentLevel + delta));
        return { ...gap, currentLevel: adjusted };
      });

      try {
        await fetch(`/api/plan/${planId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "saveDiagnostic",
            score,
            updatedSkillGaps: updatedGaps,
          }),
        });
        onComplete(score, updatedGaps);
      } finally {
        setSaving(false);
      }
    }
  }

  if (questions.length === 0 && !loading) {
    return (
      <div className="rounded-xl border border-zinc-800/80 bg-[#0c0c0f] p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-lime-400">
          <BrainCircuit className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-white">
          Adaptive Skill Diagnostic
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
          Take a quick 5-question check tailored to{" "}
          <span className="font-medium text-zinc-200">{targetRole}</span>. Your
          score will automatically recalibrate your Skill-Gap Radar.
        </p>

        {savedScore !== null && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-lime-400/30 bg-lime-400/10 px-3.5 py-1 font-mono text-xs font-semibold text-lime-300">
            Last Verified Score: {savedScore}%
          </div>
        )}

        {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}

        <div className="mt-6">
          <button
            onClick={startQuiz}
            className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-6 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-lime-300"
          >
            {savedScore !== null ? "Retake Diagnostic" : "Start 5-Question Quiz"}
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800/80 bg-[#0c0c0f] p-12 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-lime-400" />
        <p className="mt-3 font-mono text-xs text-zinc-400">
          Generating 5 diagnostic questions for {targetRole}...
        </p>
      </div>
    );
  }

  if (finished) {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const score = Math.round((correctCount / questions.length) * 100);

    return (
      <div className="rounded-xl border border-zinc-800/80 bg-[#0c0c0f] p-8 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-lime-400">
          Diagnostic Complete
        </p>
        <h3 className="mt-2 font-mono text-4xl font-extrabold text-white">
          {score}%
        </h3>
        <p className="mt-1 text-sm text-zinc-400">
          You got {correctCount} out of {questions.length} correct.{" "}
          {saving
            ? "Recalibrating your Skill-Gap Radar..."
            : "Your Skill-Gap Radar has been updated!"}
        </p>
        <button
          onClick={startQuiz}
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-5 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Try Another Set
        </button>
      </div>
    );
  }

  const q = questions[currentIdx];
  const answered = selectedOption !== null;

  return (
    <div className="rounded-xl border border-zinc-800/80 bg-[#0c0c0f] p-6">
      <div className="mb-4 flex items-center justify-between font-mono text-xs text-zinc-500">
        <span className="rounded border border-lime-400/30 bg-lime-400/10 px-2.5 py-0.5 text-lime-300">
          Testing: {q.skill}
        </span>
        <span>
          {currentIdx + 1} / {questions.length}
        </span>
      </div>

      <h3 className="text-base font-semibold leading-relaxed text-white">
        {q.question}
      </h3>

      <div className="mt-5 space-y-2.5">
        {q.options.map((opt, idx) => {
          let style =
            "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700";

          if (answered) {
            if (idx === q.correctIndex) {
              style = "border-lime-400/60 bg-lime-400/10 text-lime-200";
            } else if (idx === selectedOption) {
              style = "border-rose-500/60 bg-rose-500/10 text-rose-200";
            }
          }

          return (
            <button
              key={idx}
              disabled={answered}
              onClick={() => setSelectedOption(idx)}
              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition ${style}`}
            >
              <span>{opt}</span>
              {answered && idx === q.correctIndex && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-400" />
              )}
              {answered && idx === selectedOption && idx !== q.correctIndex && (
                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 text-xs leading-relaxed text-zinc-300">
          <span className="font-mono font-semibold text-lime-400">
            Explanation:{" "}
          </span>
          {q.explanation}
        </div>
      )}

      <div className="mt-5 flex justify-end">
        <button
          disabled={!answered}
          onClick={handleNext}
          className="rounded-lg bg-lime-400 px-5 py-2 text-sm font-bold text-zinc-950 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {currentIdx + 1 === questions.length
            ? "Finish & Update Radar"
            : "Next Question"}
        </button>
      </div>
    </div>
  );
}