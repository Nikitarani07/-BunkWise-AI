"use client";

import { useState, useEffect } from "react";
import { Sliders, Sparkles, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Subject, UserSettings } from "@/lib/types";
import {
  calculateAttendancePercentage,
  calculateSafeBunks,
  calculateRecoveryClasses,
} from "@/lib/attendance";

export default function PredictorPage() {
  const [subjects] = useLocalStorage<Subject[]>("bunkwise-subjects", []);
  const [settings] = useLocalStorage<UserSettings>("bunkwise-settings", {
    name: "Demo Student",
    college: "BITS Pilani",
    targetAttendance: 75,
    email: "demo@college.edu",
    notifications: true,
  });

  // Simulator controls
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("custom");
  const [attended, setAttended] = useState(15);
  const [conducted, setConducted] = useState(20);
  const [futureBunks, setFutureBunks] = useState(2);
  const [futureAttendedClasses, setFutureAttendedClasses] = useState(5); // Future planned attended classes
  const [target, setTarget] = useState(settings.targetAttendance);

  // Sync with selected subject
  useEffect(() => {
    if (selectedSubjectId === "custom") return;
    const sub = subjects.find((s) => s.id === selectedSubjectId);
    if (sub) {
      setAttended(sub.attended);
      setConducted(sub.conducted);
    }
  }, [selectedSubjectId, subjects]);

  // Calculations
  const currentPercentage = conducted > 0 ? (attended / conducted) * 100 : 100;
  
  // Future trajectory
  // Conducted increases by (futureBunks + futureAttendedClasses)
  // Attended increases by (futureAttendedClasses)
  const totalFutureClasses = futureBunks + futureAttendedClasses;
  const projectedAttended = attended + futureAttendedClasses;
  const projectedConducted = conducted + totalFutureClasses;
  
  const projectedPercentage = projectedConducted > 0 
    ? (projectedAttended / projectedConducted) * 100 
    : 100;

  const isProjectedSafe = projectedPercentage >= target;

  // Safe bunks remaining right now
  const safeBunks = currentPercentage >= target
    ? Math.max(0, Math.floor((attended * 100) / target - conducted))
    : 0;

  // Recovery required to hit target based on future projection
  const recoveryClasses = projectedPercentage < target
    ? Math.max(0, Math.ceil((target * projectedConducted - 100 * projectedAttended) / (100 - target)))
    : 0;

  // Risk Score calculation (0 - 100)
  // 100 - projectedPercentage, scaled based on how close to target it is.
  // If projectedPercentage is 100%, risk is 0. If it is exactly target, risk is 30.
  // If it is below target, risk scales up to 100.
  let riskScore = 0;
  if (projectedPercentage >= target) {
    // Risk is between 0 and 30
    const margin = projectedPercentage - target;
    const maxMargin = 100 - target;
    riskScore = Math.max(0, Math.round(30 - (margin / (maxMargin || 1)) * 30));
  } else {
    // Risk is between 30 and 100
    const deficit = target - projectedPercentage;
    riskScore = Math.min(100, Math.round(30 + (deficit / target) * 70));
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Advanced Predictor</h1>
        <p className="text-slate-400 text-sm mt-1">
          Simulate future absences, extra class credits, and predict your final margin percentages.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Simulator controls */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl glass-panel relative space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-white/5">
            <Sliders className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Simulation Variables</h2>
          </div>

          {/* Quick Select Subject */}
          {subjects.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">
                Load Course Subject
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:border-purple-500 outline-none"
              >
                <option value="custom">-- Custom Variables (Independent) --</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({calculateAttendancePercentage(s.attended, s.conducted).toFixed(0)}%)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Attended Classes Slider */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-300 font-semibold">Attended Classes</span>
              <span className="text-white font-bold">{attended} classes</span>
            </div>
            <input
              type="range"
              min="0"
              max="120"
              value={attended}
              onChange={(e) => {
                const val = Number(e.target.value);
                setAttended(val);
                if (val > conducted) setConducted(val);
              }}
              className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Conducted Classes Slider */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-300 font-semibold">Total Conducted Classes</span>
              <span className="text-white font-bold">{conducted} classes</span>
            </div>
            <input
              type="range"
              min={attended}
              max="120"
              value={conducted}
              onChange={(e) => setConducted(Number(e.target.value))}
              className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
            {/* Future Bunks */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-400 mb-2">
                <span>PLANNED BUNKS</span>
                <span className="text-purple-400 font-bold">{futureBunks}</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={futureBunks}
                onChange={(e) => setFutureBunks(Number(e.target.value))}
                className="w-full accent-purple-400 bg-slate-800 h-1 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Future Attended */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-400 mb-2">
                <span>PLANNED ATTENDED</span>
                <span className="text-cyan-400 font-bold">{futureAttendedClasses}</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                value={futureAttendedClasses}
                onChange={(e) => setFutureAttendedClasses(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-800 h-1 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Threshold Limit */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">CRITERIA LIMIT</label>
              <select
                value={target}
                onChange={(e) => setTarget(Number(e.target.value))}
                className="w-full p-2.5 rounded-lg bg-slate-900 border border-white/10 text-white text-xs focus:border-purple-500 outline-none"
              >
                <option value={75}>75% (Target)</option>
                <option value={80}>80% (VTU)</option>
                <option value={85}>85% (LPU)</option>
                <option value={90}>90% (Strict)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card Outputs */}
          <div className="p-6 rounded-2xl glass-panel relative overflow-hidden text-center">
            {/* Background lighting */}
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-[90px] pointer-events-none ${
              isProjectedSafe ? "bg-emerald-500/10" : "bg-red-500/10"
            }`} />

            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
              Projected Final Score
            </span>
            <div className="my-4">
              <span className={`text-6xl font-extrabold tracking-tighter ${
                isProjectedSafe ? "text-emerald-400" : "text-red-400"
              }`}>
                {projectedPercentage.toFixed(1)}%
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-6 border uppercase tracking-wider bg-slate-950">
              {isProjectedSafe ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Safe Standing</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span className="text-red-400">Detention Warning</span>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-6 text-left">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block font-semibold">Current %</span>
                <span className="text-white font-bold text-base mt-1 block">
                  {currentPercentage.toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block font-semibold">Simulation Margin</span>
                <span className="text-white font-bold text-base mt-1 block">
                  {projectedPercentage >= currentPercentage ? "+" : ""}
                  {(projectedPercentage - currentPercentage).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Recovery and Risk index */}
          <div className="p-6 rounded-2xl glass-panel relative space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-400 mb-2">
                <span>SIMULATED RISK SCORE</span>
                <span className={`font-bold ${riskScore > 70 ? "text-red-400" : riskScore > 35 ? "text-amber-400" : "text-emerald-400"}`}>
                  {riskScore}%
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    riskScore > 70 ? "bg-red-500" : riskScore > 35 ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${riskScore}%` }}
                />
              </div>
            </div>

            <div className="border-t border-white/5 pt-4 grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5">
                <span className="text-[9px] uppercase font-bold text-slate-500 block">Bunks Remaining Now</span>
                <span className="text-lg font-extrabold text-white mt-1 block">{safeBunks} classes</span>
                <span className="text-[9px] text-slate-400 block mt-1">Before simulation</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5">
                <span className="text-[9px] uppercase font-bold text-slate-500 block">Conseq. Recovery Classes</span>
                <span className={`text-lg font-extrabold mt-1 block ${recoveryClasses > 0 ? "text-red-400" : "text-emerald-400"}`}>
                  {recoveryClasses} classes
                </span>
                <span className="text-[9px] text-slate-400 block mt-1">If forecast is followed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
