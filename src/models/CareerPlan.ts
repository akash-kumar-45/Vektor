import mongoose, { Schema, Document } from "mongoose";

export interface ICareerPlan extends Document {
  userId?: string | null;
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
      completed: boolean;
    }[];
  }[];
  projects: {
    title: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    description: string;
    techStack: string[];
    keyFeatures: string[];
    completed: boolean;
  }[];
  interviewPrep: {
    question: string;
    topic: string;
    hint: string;
    sampleAnswer: string;
  }[];
  diagnosticScore: number | null;
  mentorHistory: {
  role: "user" | "assistant";
  text: string;
  createdAt?: Date;
}[];
  createdAt: Date;
  updatedAt: Date;
}

const CareerPlanSchema = new Schema<ICareerPlan>(
  {
    userId: { type: String, default: null, index: true },
    studentName: { type: String, required: true },
    education: { type: String, required: true },
    interests: [{ type: String }],
    currentSkills: [{ type: String }],
    targetRole: { type: String, required: true },
    experienceLevel: { type: String, default: "Beginner" },
    weeklyHours: { type: Number, default: 10 },
    timelineWeeks: { type: Number, default: 12 },
    recommendedRoles: [
      {
        title: String,
        matchScore: Number,
        reason: String,
        avgSalary: String,
      },
    ],
    skillGaps: [
      {
        skill: String,
        currentLevel: Number,
        requiredLevel: Number,
        priority: { type: String, enum: ["High", "Medium", "Low"] },
        category: String,
      },
    ],
    roadmap: [
      {
        weekRange: String,
        focus: String,
        milestone: String,
        tasks: [
          {
            id: String,
            title: String,
            resource: String,
            estimatedHours: Number,
            completed: { type: Boolean, default: false },
          },
        ],
      },
    ],
    projects: [
      {
        title: String,
        difficulty: {
          type: String,
          enum: ["Beginner", "Intermediate", "Advanced"],
        },
        description: String,
        techStack: [String],
        keyFeatures: [String],
        completed: { type: Boolean, default: false },
      },
    ],
    interviewPrep: [
      {
        question: String,
        topic: String,
        hint: String,
        sampleAnswer: String,
      },
    ],
    diagnosticScore: { type: Number, default: null },
    mentorHistory: [
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
],
  },
  { timestamps: true }
);

export const CareerPlan =
  mongoose.models.CareerPlan ||
  mongoose.model<ICareerPlan>("CareerPlan", CareerPlanSchema);