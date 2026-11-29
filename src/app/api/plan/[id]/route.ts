import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { CareerPlan } from "@/models/CareerPlan";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();

    const plan = await CareerPlan.findById(id);
    if (!plan) {
      return NextResponse.json({ error: "Career plan not found" }, { status: 404 });
    }

    return NextResponse.json({ plan });
  } catch (err) {
    console.error("Failed to fetch plan:", err);
    return NextResponse.json({ error: "Invalid plan ID" }, { status: 400 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    await connectDB();

    const plan = await CareerPlan.findById(id);
    if (!plan) {
      return NextResponse.json({ error: "Career plan not found" }, { status: 404 });
    }

    if (body.type === "toggleTask") {
      for (const phase of plan.roadmap) {
        const task = phase.tasks.find((t: { id: string }) => t.id === body.taskId);
        if (task) {
          task.completed = Boolean(body.completed);
          break;
        }
      }
    } else if (body.type === "toggleProject") {
      const proj = plan.projects[body.projectIndex];
      if (proj) {
        proj.completed = Boolean(body.completed);
      }
    } else if (body.type === "saveDiagnostic") {
      plan.diagnosticScore = Number(body.score);
      if (Array.isArray(body.updatedSkillGaps)) {
        plan.skillGaps = body.updatedSkillGaps;
      }
    }

    await plan.save();
    return NextResponse.json({ plan });
  } catch (err) {
    console.error("Failed to update plan:", err);
    return NextResponse.json({ error: "Failed to update plan" }, { status: 500 });
  }
}