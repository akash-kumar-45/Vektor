import { NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";
import { connectDB } from "@/lib/mongodb";
import { CareerPlan } from "@/models/CareerPlan";

export async function POST(req: Request) {
  try {
    const { planId, message, history = [], planContext } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const systemContext = `
You are Vektor AI, a sharp, encouraging senior mentor and domain expert in ${planContext?.targetRole || "career development"}.
You are guiding ${planContext?.studentName || "a student"} who is targeting: ${planContext?.targetRole || "their dream career"}.
Education / Background: ${planContext?.education || "Student"}.
Current Skills: ${(planContext?.currentSkills || []).join(", ") || "Starting out"}.
Top Skill Gaps: ${(planContext?.skillGaps || []).map((g: { skill: string }) => g.skill).join(", ") || "Core fundamentals"}.

Guidelines:
- Give concrete, domain-accurate, actionable advice (exams, eligibility, practical projects, or interview prep)—zero generic fluff.
- If they ask for a mock interview or viva, ask one sharp question at a time and grade their answer honestly.
- Keep responses concise (under 150 words unless they ask for a deep dive) and easy to read.
`;

    const formattedHistory = history
      .slice(-8)
      .map(
        (m: { role: string; text: string }) =>
          `${m.role === "user" ? "Student" : "Mentor"}: ${m.text}`
      )
      .join("\n");

    const fullPrompt = `${systemContext}\n\nConversation so far:\n${formattedHistory}\nStudent: ${message}\nMentor:`;

    const reply =
      (await generateText(fullPrompt, 0.6)) ||
      "Give me a second—mind asking that again?";

    // Persist both messages to MongoDB under this plan's ID
    if (planId) {
      await connectDB();
      await CareerPlan.findByIdAndUpdate(planId, {
        $push: {
          mentorHistory: {
            $each: [
              { role: "user", text: message, createdAt: new Date() },
              { role: "assistant", text: reply, createdAt: new Date() },
            ],
          },
        },
      });
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Mentor chat failed:", err);
    return NextResponse.json(
      { error: "Mentor is temporarily unavailable." },
      { status: 500 }
    );
  }
}