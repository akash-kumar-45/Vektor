import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { CareerPlan } from "@/models/CareerPlan";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ plans: [] });
  }

  try {
    await connectDB();

    const plans = await CareerPlan.find({ userId: user.userId })
      .sort({ createdAt: -1 })
      .select("_id studentName targetRole education diagnosticScore roadmap createdAt")
      .lean();

    return NextResponse.json({ plans });
  } catch (err) {
    console.error("Fetch plans failed:", err);
    return NextResponse.json({ error: "Failed to load saved plans." }, { status: 500 });
  }
}