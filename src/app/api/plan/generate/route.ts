import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { CareerPlan } from "@/models/CareerPlan";
import { generateJSON } from "@/lib/gemini";
import { getCurrentUser } from "@/lib/auth";

interface GeneratedPlanPayload {
  resolvedTargetRole: string;
  recommendedRoles: {
    title: string;
    matchScore: number;
    reason: string;
    avgSalary: string;
  }[];
  skillGaps: {
    skill: string;
    currentLevel: number;
    requiredLevel: number;
    priority: "High" | "Medium" | "Low";
    category: string;
  }[];
  roadmap: {
    weekRange: string;
    focus: string;
    milestone: string;
    tasks: {
      id: string;
      title: string;
      resource: string;
      estimatedHours: number;
    }[];
  }[];
  projects: {
    title: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    description: string;
    techStack: string[];
    keyFeatures: string[];
  }[];
  interviewPrep: {
    question: string;
    topic: string;
    hint: string;
    sampleAnswer: string;
  }[];
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      studentName,
      education,
      interests = [],
      currentSkills = [],
      targetRole = "Not sure",
      experienceLevel = "Beginner",
      weeklyHours = 10,
      timelineWeeks = 12,
    } = body;

    if (!studentName || !education) {
      return NextResponse.json(
        { error: "Student name and education are required." },
        { status: 400 }
      );
    }

    const prompt = `
You are an elite Staff Software Engineer and Technology Career Architect specializing in software engineering, AI/ML, data science, cloud/DevOps, cybersecurity, and product design.Analyze this student's profile and return a strictly valid JSON object (no markdown, no extra text).

Student Profile:
- Name: ${studentName}
- Education / Background: ${education}
- Interests: ${interests.join(", ") || "Exploring options"}
- Current Skills: ${currentSkills.join(", ") || "Starting from scratch"}
- Desired Career / Goal: ${targetRole}
- Experience Level: ${experienceLevel}
- Available Time: ${weeklyHours} hours/week
- Target Timeline: ${timelineWeeks} weeks

Return JSON matching this exact structure:
{
  "resolvedTargetRole": "If Desired Career is 'Not sure' or empty, pick the #1 best-fit career; otherwise keep their Desired Career.",
  "recommendedRoles": [
    {
      "title": "Career / Role Name",
      "matchScore": 92,
      "reason": "1 concise sentence explaining why it fits their background",
      "avgSalary": "Realistic entry-level compensation or pay scale in INR (e.g. ₹8–14 LPA or Pay Level 10)"
    }
  ],
  "skillGaps": [
    {
      "skill": "Core Skill, Exam Subject, or Competency",
      "currentLevel": 25,
      "requiredLevel": 85,
      "priority": "High",
      "category": "Core | Practical | Exam/Credential | Soft Skill"
    }
  ],
  "roadmap": [
    {
      "weekRange": "Weeks 1-3",
      "focus": "Phase Title",
      "milestone": "Concrete deliverable, exam milestone, or practical outcome by end of this phase",
      "tasks": [
        {
          "id": "w1-t1",
          "title": "Specific actionable learning, exam prep, or practical task",
          "resource": "Real free/standard resource (e.g. Official Docs, Bare Acts, NCERT, Coursera, CS50, etc.)",
          "estimatedHours": 4
        }
      ]
    }
  ],
  "projects": [
    {
      "title": "Practical project, case study, moot court brief, research paper, or portfolio piece appropriate to their field",
      "difficulty": "Beginner",
      "description": "2 sentences on what it involves and why recruiters/evaluators in this field value it",
      "techStack": ["Key Tool, Method, Framework, or Subject 1", "Key Tool/Method 2"],
      "keyFeatures": ["Actionable step or component 1", "Component 2", "Component 3"]
    }
  ],
  "interviewPrep": [
    {
      "question": "Realistic interview, viva, or exam-board question for this exact career",
      "topic": "Topic tag",
      "hint": "Quick nudge in the right direction",
      "sampleAnswer": "Clear, structured 3-4 sentence model answer"
    }
  ]
}

Rules:
- Adapt ALL terminology naturally to the student's field (e.g., for Law -> Judiciary, include eligibility exams like PCS-J, Bare Acts, moot court/judgment writing; for Tech -> coding/system design/repos; for Finance -> models/certifications).
- Provide exactly 3 recommendedRoles.
- Provide exactly 6 skillGaps (scores 0 to 100, realistically reflecting their currentSkills).
- Provide exactly 4 roadmap phases evenly dividing the ${timelineWeeks} weeks, with 5 to 6 detailed, actionable tasks per phase (covering theory, hands-on practice, revision, and mini-deliverables) that fit within ${weeklyHours} hrs/week.- Provide exactly 3 practical projects/case studies (one Beginner, one Intermediate, one Advanced).
- Provide exactly 4 interviewPrep / viva questions targeting their biggest skill gaps.
`;

    const aiData = await generateJSON<GeneratedPlanPayload>(prompt);

    await connectDB();

    const formattedRoadmap = aiData.roadmap.map((phase) => ({
      ...phase,
      tasks: phase.tasks.map((task) => ({
        ...task,
        completed: false,
      })),
    }));

    const formattedProjects = aiData.projects.map((proj) => ({
      ...proj,
      completed: false,
    }));

    const currentUser = await getCurrentUser();
    const savedPlan = await CareerPlan.create({
      userId: currentUser?.userId || null,
      studentName,
      education,
      interests,
      currentSkills,
      targetRole: aiData.resolvedTargetRole || targetRole,
      experienceLevel,
      weeklyHours,
      timelineWeeks,
      recommendedRoles: aiData.recommendedRoles,
      skillGaps: aiData.skillGaps,
      roadmap: formattedRoadmap,
      projects: formattedProjects,
      interviewPrep: aiData.interviewPrep,
    });

    return NextResponse.json({ id: savedPlan._id, plan: savedPlan }, { status: 201 });
  } catch (err) {
    console.error("Plan generation failed:", err);
    return NextResponse.json(
      { error: "Failed to generate career plan. Check your API key or MongoDB connection." },
      { status: 500 }
    );
  }
}