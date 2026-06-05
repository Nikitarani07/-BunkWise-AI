"use client";

import { motion } from "framer-motion";
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Heart,
  TrendingDown,
  Calendar,
  ChevronRight,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Subject, UserSettings } from "@/lib/types";
import {
  calculateAttendancePercentage,
  calculateSafeBunks,
  calculateRecoveryClasses,
} from "@/lib/attendance";
import Link from "next/link";

export default function DashboardOverview() {
  const [subjects] = useLocalStorage<Subject[]>("bunkwise-subjects", []);
  const [settings] = useLocalStorage<UserSettings>("bunkwise-settings", {
    name: "Demo Student",
    college: "BITS Pilani",
    targetAttendance: 75,
    email: "demo@college.edu",
    notifications: true,
  });

  const target = settings.targetAttendance;

  // Global calculations
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalConducted = subjects.reduce((sum, s) => sum + s.conducted, 0);
  const overallPercentage =
    totalConducted > 0 ? (totalAttended / totalConducted) * 100 : 100;

  const riskSubjects = subjects.filter((s) => {
    const pct = calculateAttendancePercentage(s.attended, s.conducted);
    return pct < target;
  });

  const totalSafeBunks = subjects.reduce((sum, s) => {
    return sum + calculateSafeBunks(s.attended, s.conducted, target);
  }, 0);

  // Health Score Formula
  // Base health is the overall attendance. We subtract penalty points for risk subjects.
  // Health is capped between 0 and 100.
  const riskPenalty = riskSubjects.length * 15;
  const healthScore = Math.max(0, Math.min(100, Math.round(overallPercentage - riskPenalty)));

  // Generate AI Recommendations
  const getAIRecommendations = () => {
    if (subjects.length === 0) {
      return ["Add your college subjects to get AI-powered attendance recommendations."];
    }

    const recommendations = [];

    // Check high risk subjects
    if (riskSubjects.length > 0) {
      const highestRisk = riskSubjects.reduce((highest, current) => {
        const pctH = calculateAttendancePercentage(highest.attended, highest.conducted);
        const pctC = calculateAttendancePercentage(current.attended, current.conducted);
        return pctC < pctH ? current : highest;
      });
      const rec = calculateRecoveryClasses(highestRisk.attended, highestRisk.conducted, target);
      recommendations.push(
        `Alert: Attendance in ${highestRisk.name} is critical. You must attend the next ${rec} classes consecutively to recover.`
      );
    }

    // Check subjects with bunks left
    const safeSubjects = subjects.filter(
      (s) => calculateSafeBunks(s.attended, s.conducted, target) > 0
    );
    if (safeSubjects.length > 0) {
      const topSafe = safeSubjects[0];
      const bunks = calculateSafeBunks(topSafe.attended, topSafe.conducted, target);
      recommendations.push(
        `Tip: You have ${bunks} safe bunk(s) remaining for ${topSafe.name}. Feel free to take a study break if needed.`
      );
    }

    // General health tip
    if (healthScore > 80) {
      recommendations.push("Excellent: Your academic health score is looking strong. Keep maintaining this streak!");
    } else if (healthScore > 65) {
      recommendations.push("Warning: Try to bring up your borderline subjects to avoid last-minute attendance stress.");
    } else {
      recommendations.push("Critical: Attendance warning alerts active. Avoid skipping any classes this week.");
    }

    return recommendations;
  };

  const aiTips = getAIRecommendations();

  return (
    <div className="space-y-8">
      {/* Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-400 text-sm mt-1">
            Realtime updates for {settings.college} • Target threshold is {target}%
          </p>
        </div>
        <Link
          href="/dashboard/copilot"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-purple-500/25 bg-purple-500/5 text-purple-300 text-sm font-semibold hover:bg-purple-500/10 transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          Ask Copilot Advisor
        </Link>
      </div>

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Overall Attendance */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl glass-panel relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <span>Overall Attendance</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white">
              {overallPercentage.toFixed(1)}%
            </span>
          </div>
          <p className="text-slate-400 text-xs mt-2">
            Weighted across {subjects.length} subjects
          </p>
        </motion.div>

        {/* Safe Bunks */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="p-6 rounded-2xl glass-panel relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <span>Safe Bunks Remaining</span>
            <Calendar className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white">{totalSafeBunks}</span>
            <span className="text-slate-400 text-xs font-medium">classes</span>
          </div>
          <p className="text-slate-400 text-xs mt-2">
            Available skip counts remaining
          </p>
        </motion.div>

        {/* Risk Subjects */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl glass-panel relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <span>Subjects At Risk</span>
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold ${riskSubjects.length > 0 ? "text-red-400" : "text-white"}`}>
              {riskSubjects.length}
            </span>
            <span className="text-slate-400 text-xs font-medium">subjects</span>
          </div>
          <p className="text-slate-400 text-xs mt-2">
            Currently below target threshold
          </p>
        </motion.div>

        {/* Academic Health Score */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-6 rounded-2xl glass-panel relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <span>Academic Health</span>
            <Heart className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold ${healthScore > 80 ? "text-emerald-400" : healthScore > 60 ? "text-amber-400" : "text-red-400"}`}>
              {healthScore}
            </span>
            <span className="text-slate-400 text-xs font-medium">/ 100</span>
          </div>
          <p className="text-slate-400 text-xs mt-2">
            Overall wellness status index
          </p>
        </motion.div>
      </div>

      {/* Main Charts & Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject Comparison Custom SVG Bar Chart */}
        <div className="lg:col-span-8 p-6 rounded-2xl glass-panel relative">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-white">Subject Attendance Status</h3>
            <span className="text-xs text-slate-400 font-medium">Target Line is {target}%</span>
          </div>

          <div className="h-64 relative flex items-end justify-between px-2 pt-6">
            {/* Horizontal Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none border-b border-white/5 py-1">
              <div className="w-full border-t border-white/5 relative">
                <span className="absolute right-0 -top-2.5 text-[8px] text-slate-600 font-mono">100%</span>
              </div>
              <div className="w-full border-t border-white/5 relative">
                <span className="absolute right-0 -top-2.5 text-[8px] text-slate-600 font-mono">75%</span>
              </div>
              <div className="w-full border-t border-white/5 relative">
                <span className="absolute right-0 -top-2.5 text-[8px] text-slate-600 font-mono">50%</span>
              </div>
              <div className="w-full border-t border-white/5 relative">
                <span className="absolute right-0 -top-2.5 text-[8px] text-slate-600 font-mono">25%</span>
              </div>
            </div>

            {/* Target Line marker overlay */}
            <div
              className="absolute left-0 right-0 border-t border-dashed border-purple-500/50 z-10 pointer-events-none"
              style={{ bottom: `${target}%` }}
            >
              <span className="absolute left-2 -top-2 px-1.5 py-0.5 rounded bg-purple-500/20 text-[8px] font-bold text-purple-300 tracking-wider">
                TARGET ({target}%)
              </span>
            </div>

            {/* Bars */}
            {subjects.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm font-medium">
                No subject logs found. Go to Subjects page to add classes.
              </div>
            ) : (
              subjects.map((sub, i) => {
                const pct = calculateAttendancePercentage(sub.attended, sub.conducted);
                const isUnder = pct < target;
                const baseName = sub.name.split(" (")[0];

                return (
                  <div key={sub.id} className="flex flex-col items-center flex-1 group z-10 max-w-[80px]">
                    <div className="text-[10px] font-bold text-white mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 px-1.5 py-0.5 rounded border border-white/10 shadow-lg -translate-y-1">
                      {pct.toFixed(0)}%
                    </div>
                    {/* Visual Bar */}
                    <div className="w-6 sm:w-8 bg-slate-800/40 rounded-t-lg relative h-48 flex items-end">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${pct}%` }}
                        transition={{ duration: 0.8, delay: i * 0.05 }}
                        className={`w-full rounded-t-lg bg-gradient-to-t ${
                          isUnder
                            ? "from-red-600/70 to-red-400/80 shadow-md shadow-red-500/10"
                            : pct >= 90
                            ? "from-emerald-600/70 to-cyan-400/80 shadow-md shadow-emerald-500/10"
                            : "from-purple-600/70 to-purple-400/80 shadow-md shadow-purple-500/10"
                        }`}
                      />
                    </div>
                    <span className="text-[9px] text-slate-500 font-semibold truncate mt-2 max-w-full text-center px-1">
                      {baseName}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* AI Recommendations / Insights Widget */}
        <div className="lg:col-span-4 p-6 rounded-2xl glass-panel relative flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <h3 className="text-base font-bold text-white">AI Copilot Recommendations</h3>
            </div>

            <div className="space-y-4">
              {aiTips.map((tip, idx) => {
                const isAlert = tip.startsWith("Alert:");
                const isTip = tip.startsWith("Tip:");
                const isGeneral = tip.startsWith("Excellent:") || tip.startsWith("Warning:") || tip.startsWith("Critical:");

                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl text-xs border leading-relaxed ${
                      isAlert
                        ? "bg-red-500/5 border-red-500/10 text-red-300"
                        : isTip
                        ? "bg-cyan-500/5 border-cyan-500/10 text-cyan-300"
                        : isGeneral && (tip.startsWith("Warning:") || tip.startsWith("Critical:"))
                        ? "bg-amber-500/5 border-amber-500/10 text-amber-300"
                        : "bg-emerald-500/5 border-emerald-500/10 text-emerald-300"
                    }`}
                  >
                    <span className="font-bold block mb-1">
                      {isAlert ? "⚠️ BOUNDARY CRISIS" : isTip ? "💡 SKIP POTENTIAL" : "🎯 STATUS EVALUATION"}
                    </span>
                    {isAlert || isTip ? tip.substring(tip.indexOf(":") + 2) : tip}
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            href="/dashboard/copilot"
            className="w-full mt-6 py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-slate-300 hover:text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
          >
            Consult Advisor Chat
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Secondary Row: Quick Actions & Subjects Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject status breakdown list */}
        <div className="lg:col-span-2 p-6 rounded-2xl glass-panel">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white">Recent Attendance Trajectory</h3>
            <Link
              href="/dashboard/subjects"
              className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
            >
              Configure Subjects <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {subjects.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-sm font-medium">
              No subjects registered. Let's create your subjects.
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {subjects.slice(0, 4).map((sub) => {
                const pct = calculateAttendancePercentage(sub.attended, sub.conducted);
                const isUnder = pct < target;
                const safe = calculateSafeBunks(sub.attended, sub.conducted, target);
                const recovery = calculateRecoveryClasses(sub.attended, sub.conducted, target);

                return (
                  <div key={sub.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                        isUnder ? "bg-red-500/10 text-red-400" : "bg-purple-500/10 text-purple-400"
                      }`}>
                        {sub.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{sub.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">Held by {sub.faculty}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-right shrink-0">
                      <div>
                        <span className="text-xs text-slate-400 font-medium">{sub.attended}/{sub.conducted} classes</span>
                      </div>
                      <div className="w-16">
                        <span className={`text-sm font-extrabold ${isUnder ? "text-red-400" : "text-emerald-400"}`}>
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-24 text-right">
                        {isUnder ? (
                          <span className="text-[10px] font-bold bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full border border-red-500/15">
                            Need {recovery}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/15">
                            {safe} Bunks
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Help Calendar Box */}
        <div className="p-6 rounded-2xl glass-panel relative flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

          <div>
            <h3 className="text-base font-bold text-white mb-2">Simulate Skips Safely</h3>
            <p className="text-slate-400 text-xs leading-relaxed mb-6">
              Plan out skipped classes beforehand. Calculate how upcoming festivals, exams, or holidays will impact your margins.
            </p>
          </div>

          <div className="space-y-4">
            <Link
              href="/dashboard/predictor"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-800 text-white font-bold p-3.5 rounded-xl hover:from-purple-500 hover:to-purple-700 transition-colors text-xs shadow-lg shadow-purple-500/10"
            >
              Open Smart Predictor
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard/timetable"
              className="w-full flex items-center justify-center gap-2 bg-slate-900 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white font-bold p-3.5 rounded-xl transition-colors text-xs"
            >
              View Class Timetable
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
