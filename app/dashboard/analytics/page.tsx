"use client";

import { motion } from "framer-motion";
import { TrendingUp, AlertTriangle, CheckCircle, BarChart3, Layers } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Subject, UserSettings } from "@/lib/types";
import { calculateAttendancePercentage } from "@/lib/attendance";

export default function AnalyticsPage() {
  const [subjects] = useLocalStorage<Subject[]>("bunkwise-subjects", []);
  const [settings] = useLocalStorage<UserSettings>("bunkwise-settings", {
    name: "Demo Student",
    college: "BITS Pilani",
    targetAttendance: 75,
    email: "demo@college.edu",
    notifications: true,
  });

  const target = settings.targetAttendance;

  // Compute stats for charts
  const totalSubjects = subjects.length;
  const safeCount = subjects.filter(
    (s) => calculateAttendancePercentage(s.attended, s.conducted) >= target
  ).length;
  const dangerCount = totalSubjects - safeCount;

  // Mock weekly points for line chart
  const weeklyData = [
    { label: "W1", value: 85 },
    { label: "W2", value: 82 },
    { label: "W3", value: 88 },
    { label: "W4", value: 76 },
    { label: "W5", value: 79 },
    { label: "W6", value: 82 },
  ];

  // SVG dimensions for Line Chart
  const svgWidth = 500;
  const svgHeight = 160;
  const padding = 30;
  const chartWidth = svgWidth - padding * 2;
  const chartHeight = svgHeight - padding * 2;

  // Generate SVG path for line chart
  const points = weeklyData.map((d, index) => {
    const x = padding + (index / (weeklyData.length - 1)) * chartWidth;
    // value of 100 corresponds to y = padding, value of 0 corresponds to y = svgHeight - padding
    const y = svgHeight - padding - (d.value / 100) * chartHeight;
    return { x, y, value: d.value, label: d.label };
  });

  const linePath = points.reduce((path, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
  }, "");

  // Generate SVG path for filled area underneath line chart
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${svgHeight - padding} L ${points[0].x} ${svgHeight - padding} Z`
    : "";

  // Mock heatmap log
  const heatmapGrid = Array.from({ length: 24 }).map((_, i) => {
    const statuses: ("present" | "absent" | "empty")[] = ["present", "present", "absent", "present", "empty"];
    const status = statuses[i % statuses.length];
    return { id: i, status };
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Semester Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">
          Detailed metrics and charts showing semester attendance behavior.
        </p>
      </div>

      {subjects.length === 0 ? (
        <div className="p-12 text-center rounded-2xl glass-panel text-slate-500 text-sm font-semibold max-w-xl mx-auto">
          <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="mb-2">No data available for charts.</p>
          <p className="text-slate-400 text-xs">
            Add course subjects to generate attendance graphs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Attendance Trend Line Chart */}
          <div className="lg:col-span-8 p-6 rounded-2xl glass-panel relative flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-2">Overall Weekly Trajectory</h3>
              <p className="text-slate-400 text-xs mb-6">
                Your average attendance percentage tracked week by week.
              </p>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="w-full h-48 relative">
              <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="chart-area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="chart-line-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>

                {/* Target line */}
                <line
                  x1={padding}
                  y1={svgHeight - padding - (target / 100) * chartHeight}
                  x2={svgWidth - padding}
                  y2={svgHeight - padding - (target / 100) * chartHeight}
                  stroke="rgba(139, 92, 246, 0.25)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />

                {/* Area path */}
                {areaPath && (
                  <motion.path
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                    d={areaPath}
                    fill="url(#chart-area-grad)"
                  />
                )}

                {/* Line path */}
                {linePath && (
                  <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    d={linePath}
                    fill="none"
                    stroke="url(#chart-line-grad)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Markers */}
                {points.map((p, index) => (
                  <g key={index} className="group cursor-pointer">
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="4.5"
                      className="fill-[#030308] stroke-purple-500 stroke-[3.5]"
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="9"
                      className="fill-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                    {/* Tooltip on hover */}
                    <text
                      x={p.x}
                      y={p.y - 12}
                      textAnchor="middle"
                      className="text-[9px] font-bold fill-white opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 px-1 py-0.5 rounded font-mono"
                    >
                      {p.value}%
                    </text>
                    {/* Axis Labels */}
                    <text
                      x={p.x}
                      y={svgHeight - padding + 18}
                      textAnchor="middle"
                      className="text-[9px] font-semibold fill-slate-500 font-mono"
                    >
                      {p.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Subject Risk Doughnut/Gauge */}
          <div className="lg:col-span-4 p-6 rounded-2xl glass-panel relative flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-2">Subject Safety Profile</h3>
              <p className="text-slate-400 text-xs mb-6">
                Distribution of course ratios against target.
              </p>
            </div>

            {/* SVG Doughnut */}
            <div className="flex justify-center relative mb-6">
              <svg width="140" height="140" className="transform -rotate-90">
                <circle cx="70" cy="70" r="50" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="12" />
                <motion.circle
                  cx="70"
                  cy="70"
                  r="50"
                  fill="transparent"
                  stroke="url(#chart-line-grad)"
                  strokeWidth="12"
                  strokeDasharray={`${2 * Math.PI * 50}`}
                  initial={{ strokeDashoffset: `${2 * Math.PI * 50}` }}
                  animate={{
                    strokeDashoffset: `${
                      2 * Math.PI * 50 * (1 - (totalSubjects > 0 ? safeCount / totalSubjects : 1))
                    }`,
                  }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  strokeLinecap="round"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-white">
                  {totalSubjects > 0 ? Math.round((safeCount / totalSubjects) * 100) : 100}%
                </span>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Safe Ratio</span>
              </div>
            </div>

            {/* Labels breakdown */}
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Safe Subjects</span>
                </div>
                <span className="font-bold text-white">{safeCount} courses</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span>At Risk / Warning</span>
                </div>
                <span className="font-bold text-white">{dangerCount} courses</span>
              </div>
            </div>
          </div>

          {/* Grid Row 2: Heatmap & Progress */}
          <div className="lg:col-span-5 p-6 rounded-2xl glass-panel relative flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-2">Class Attendance Density</h3>
              <p className="text-slate-400 text-xs mb-4">
                Heatmap density of recently logged class status.
              </p>
            </div>

            <div className="grid grid-cols-6 gap-2.5 my-4">
              {heatmapGrid.map((cell) => (
                <div
                  key={cell.id}
                  className={`aspect-square rounded-lg border transition-all ${
                    cell.status === "present"
                      ? "bg-emerald-500/10 border-emerald-500/25 shadow-sm shadow-emerald-500/5 hover:bg-emerald-500/20"
                      : cell.status === "absent"
                      ? "bg-red-500/10 border-red-500/25 shadow-sm shadow-red-500/5 hover:bg-red-500/20"
                      : "bg-slate-900 border-white/5 hover:bg-slate-800"
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-4 text-[10px] text-slate-500 font-bold uppercase tracking-wider pt-2 border-t border-white/5">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500/35" />
                <span>Present</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-red-500/20 border border-red-500/35" />
                <span>Absent / Bunk</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-slate-900 border border-white/5" />
                <span>No Session</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-2xl glass-panel relative flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-2">Semester Progress</h3>
              <p className="text-slate-400 text-xs mb-6">
                Estimated progress of classes conducted relative to overall semester length.
              </p>
            </div>

            <div className="space-y-4 my-auto">
              <div className="flex justify-between items-baseline text-sm">
                <span className="text-slate-300 font-semibold">Semester Length (Estim.)</span>
                <span className="text-white font-bold">14 / 24 Weeks Done</span>
              </div>

              {/* Progress gauge bar */}
              <div className="w-full bg-slate-800/40 rounded-full h-3 overflow-hidden relative border border-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "58%" }}
                  transition={{ duration: 1.2 }}
                  className="bg-gradient-to-r from-purple-600 to-cyan-500 h-full rounded-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs text-slate-400 pt-4">
                <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5">
                  <span className="text-[10px] font-bold text-slate-500 block mb-1">TOTAL LECTURES HELD</span>
                  <span className="text-white font-bold text-base">
                    {subjects.reduce((sum, s) => sum + s.conducted, 0)} classes
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5">
                  <span className="text-[10px] font-bold text-slate-500 block mb-1">STREAK HEALTH SCORE</span>
                  <span className="text-emerald-400 font-bold text-base">Perfect Streak</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
