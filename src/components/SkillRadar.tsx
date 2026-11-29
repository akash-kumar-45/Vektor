"use client";

import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
} from "recharts";

export interface SkillGapItem {
  skill: string;
  currentLevel: number;
  requiredLevel: number;
  priority: "High" | "Medium" | "Low";
  category: string;
}

export default function SkillRadar({ data }: { data: SkillGapItem[] }) {
  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="#1e3268" />
          <PolarAngleAxis
            dataKey="skill"
            tick={{ fill: "#a9d6ff", fontSize: 10 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: "#6b8eff", fontSize: 9 }}
          />
          <Radar
            name="Target Standard"
            dataKey="requiredLevel"
            stroke="#a9d6ff"
            fill="#a9d6ff"
            fillOpacity={0.15}
          />
          <Radar
            name="Your Current Level"
            dataKey="currentLevel"
            stroke="#6b8eff"
            fill="#1d39c4"
            fillOpacity={0.5}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#07112b",
              borderColor: "#1e3268",
              borderRadius: "8px",
              fontSize: "11px",
              color: "#e8f1ff",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}