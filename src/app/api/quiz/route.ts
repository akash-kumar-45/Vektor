import { NextResponse } from "next/server";
import { generateJSON } from "@/lib/gemini";

interface QuizQuestion {
  id: number;
  skill: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export async function POST(req: Request) {
  try {
    const { targetRole, currentSkills = [], skillGaps = [] } = await req.json();

    if (!targetRole) {
      return NextResponse.json(
        { error: "Target career is required." },
        { status: 400 }
      );
    }

    const focusSkills =
      skillGaps.length > 0
        ? skillGaps.map((g: { skill: string }) => g.skill).join(", ")
        : currentSkills.join(", ") || "Core Fundamentals";

    const prompt = `
You are a domain expert and examiner creating a quick 5-question skill diagnostic for a student targeting the career: "${targetRole}".
Their current skills: ${currentSkills.join(", ") || "Beginner"}.
Key competencies to evaluate: ${focusSkills}.

Return strictly valid JSON (no markdown) matching this exact format:
{
  "questions": [
    {
      "id": 1,
      "skill": "Exact skill name from the key competencies list",
      "question": "Clear, practical multiple-choice question tailored to this exact career field",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "1 concise sentence explaining why the right answer is correct"
    }
  ]
}

Rules:
- Generate exactly 5 questions ranging from fundamentals to applied real-world scenarios in "${targetRole}".
- Each question must have exactly 4 options and a valid correctIndex (0 to 3).
- Keep questions crisp and unambiguous.
`;

    const data = await generateJSON<{ questions: QuizQuestion[] }>(prompt);
    return NextResponse.json(data);
  } catch (err) {
    console.error("Quiz generation failed:", err);
    return NextResponse.json(
      { error: "Could not generate diagnostic quiz." },
      { status: 500 }
    );
  }
}