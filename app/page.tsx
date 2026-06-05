"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ShieldAlert,
  Sliders,
  Calendar,
  MessageSquare,
  TrendingUp,
  Bell,
  Calculator,
  ArrowRight,
  Plus,
  Minus,
  CheckCircle,
  HelpCircle,
  Clock,
  Layers,
} from "lucide-react";

// Types for FAQ
interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "What is BunkWise AI?",
    answer:
      "BunkWise AI is an intelligent attendance tracking, prediction, and simulator platform built for Indian college students. It helps you manage your syllabus/attendance, predicts future status, and calculates exact recovery pathways to keep you safe from detention rules.",
  },
  {
    question: "How does the AI Predictor work?",
    answer:
      "The predictor takes your current attendance, timetabled classes, and planned holidays (bunks), then simulates your attendance trajectory. It analyzes weekly patterns to tell you which days and which subjects are at risk.",
  },
  {
    question: "Do I need to connect my college portal?",
    answer:
      "No! BunkWise AI works fully independently to respect your privacy. You can easily log your daily attendance with a single tap, or set up a custom timetable that makes updates automatic.",
  },
  {
    question: "What is the 'Safe Bunk Calculator'?",
    answer:
      "It is a formula-driven tool that tells you the maximum number of consecutive classes you can skip right now for a subject without falling below your target threshold (e.g., 75% or 80%).",
  },
  {
    question: "Is my student data secure?",
    answer:
      "Yes, your data is stored locally on your device via secure client storage. We do not sell your academic profiles to third parties.",
  },
];

export default function LandingPage() {
  // Live Demo state
  const [attended, setAttended] = useState(15);
  const [conducted, setConducted] = useState(20);
  const [futureBunks, setFutureBunks] = useState(2);
  const [target, setTarget] = useState(75);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Math calculations for demo
  const currentPercentage = conducted > 0 ? (attended / conducted) * 100 : 100;
  
  // Future attendance if we attend 0 new classes but conduct future bunks
  // Or rather: if we have N conducted and A attended, and we plan to bunk B more classes in the future.
  // This means conducted classes increase by B, while attended remains same.
  const futurePercentage = (conducted + futureBunks) > 0 
    ? (attended / (conducted + futureBunks)) * 100 
    : 100;

  // Safe bunks calculation: floor((100 * attended / target) - conducted)
  const safeBunks = currentPercentage >= target
    ? Math.max(0, Math.floor((attended * 100) / target - conducted))
    : 0;

  // Recovery calculation: ceil((target * conducted - 100 * attended) / (100 - target))
  const recoveryClasses = currentPercentage < target
    ? Math.max(0, Math.ceil((target * conducted - 100 * attended) / (100 - target)))
    : 0;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030308]">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[120px] animate-float-slow pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-cyan-900/10 rounded-full blur-[150px] animate-float-slower pointer-events-none" />

      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#030308]/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/20">
              B
            </div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
              BunkWise <span className="text-purple-400">AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#demo" className="hover:text-white transition-colors">Live Demo</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="relative group overflow-hidden rounded-xl p-[1px] font-semibold text-sm shadow-md"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-purple-600 to-cyan-500 transition-all duration-300 group-hover:opacity-90" />
              <div className="px-4 py-2 rounded-[11px] bg-slate-950 text-white transition-all duration-200 group-hover:bg-transparent">
                Start Tracking
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 md:pt-32 md:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/25 bg-purple-500/5 text-purple-300 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" />
            Empowering 10,000+ Indian College Students
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-tight"
        >
          Never Fall Below <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 text-glow-purple">
            Attendance Again
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto"
        >
          Predict, plan and optimize your college attendance with AI-driven models. 
          Know exactly how many classes you can skip, run simulations, and keep your 75% compliance safe.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-wrap justify-center gap-4"
        >
          <Link
            href="/register"
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-800 text-white font-semibold px-8 py-4 rounded-xl hover:from-purple-500 hover:to-purple-700 transition-all shadow-lg shadow-purple-500/20 transform hover:-translate-y-0.5"
          >
            Start Tracking Free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#demo"
            className="flex items-center justify-center bg-slate-900/60 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white font-semibold px-8 py-4 rounded-xl backdrop-blur-md transition-all hover:bg-slate-900/80 transform hover:-translate-y-0.5"
          >
            Try Live Demo
          </a>
        </motion.div>

        {/* Hero Visualizer */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-20 relative mx-auto max-w-4xl rounded-2xl border border-white/10 bg-slate-950/40 p-4 sm:p-6 backdrop-blur-xl shadow-2xl shadow-purple-900/20"
        >
          <div className="absolute -top-3 left-6 px-3 py-0.5 rounded-md border border-purple-500/20 bg-purple-950/50 text-[10px] uppercase font-bold tracking-widest text-purple-400">
            Realtime Analytics Preview
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <div className="p-5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Mathematics (MA-201)</span>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold text-emerald-400">85%</span>
                <span className="text-xs bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded-full font-medium">Safe</span>
              </div>
              <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: "85%" }} />
              </div>
              <span className="text-[10px] text-slate-500 block mt-2">17 of 20 classes attended</span>
            </div>

            <div className="p-5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Physics Lab (PY-202)</span>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold text-amber-400">76%</span>
                <span className="text-xs bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded-full font-medium">Warning</span>
              </div>
              <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: "76%" }} />
              </div>
              <span className="text-[10px] text-slate-500 block mt-2">13 of 17 classes attended</span>
            </div>

            <div className="p-5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Computer Networks (CS-203)</span>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold text-red-500">62%</span>
                <span className="text-xs bg-red-500/10 text-red-300 px-2 py-0.5 rounded-full font-medium">Danger</span>
              </div>
              <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div className="bg-red-500 h-full rounded-full" style={{ width: "62%" }} />
              </div>
              <span className="text-[10px] text-slate-500 block mt-2">10 of 16 classes attended</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-purple-500/5 border border-purple-500/10 text-left">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-500/15 flex items-center justify-center text-purple-400">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">AI Copilot Recommendation</h4>
                <p className="text-xs text-slate-400">Skip Computer Networks on Friday to study? Absoutely NOT. You need 5 consecutive classes to reach 75%.</p>
              </div>
            </div>
            <Link
              href="/login"
              className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 shrink-0"
            >
              Analyze Yours <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Problem Section */}
      <section className="py-20 border-t border-white/5 bg-slate-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-purple-400">The Student Struggle</h2>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white">
              Why manual attendance calculations are holding you back
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl glass-panel relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors" />
              <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-6">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">Fear of Detention</h3>
              <p className="text-slate-400 leading-relaxed text-sm">
                Colleges enforce strict rules, often requiring 75% or 85% attendance. Missing one too many classes could result in a year-back or detention from semester exams.
              </p>
            </div>

            <div className="p-8 rounded-2xl glass-panel relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors" />
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-6">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">Wasted Hours & Mental Exhaustion</h3>
              <p className="text-slate-400 leading-relaxed text-sm">
                Students spend hours weekly drafting mock scenarios in spreadsheets or paper, attempting to tally up absent marks. It is error-prone and stressful.
              </p>
            </div>

            <div className="p-8 rounded-2xl glass-panel relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors" />
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6">
                <Calculator className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">No Predictive Insights</h3>
              <p className="text-slate-400 leading-relaxed text-sm">
                Traditional checkers only look backward. They don't predict how upcoming holidays, exam weeks, or sickness will impact your score by the end of the year.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400">Platform Features</h2>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white">
              Smarter tracking. Better planning. Guaranteed results.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl glass-panel glass-panel-hover">
              <CheckCircle className="w-8 h-8 text-purple-400 mb-4" />
              <h4 className="text-base font-bold text-white mb-2">Attendance Tracker</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Log attendance subject-wise with a simple one-click Present or Absent logger.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-panel glass-panel-hover">
              <TrendingUp className="w-8 h-8 text-cyan-400 mb-4" />
              <h4 className="text-base font-bold text-white mb-2">Predictor Engine</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Input future travel, exams, or bunks to simulate your semester end attendance automatically.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-panel glass-panel-hover">
              <Calculator className="w-8 h-8 text-purple-400 mb-4" />
              <h4 className="text-base font-bold text-white mb-2">Safe Bunk Calculator</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Know the exact count of consecutive classes you can skip without dipping below requirements.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-panel glass-panel-hover">
              <Sliders className="w-8 h-8 text-cyan-400 mb-4" />
              <h4 className="text-base font-bold text-white mb-2">Recovery Planner</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Calculate exactly how many classes you must attend in a row to bounce back above 75%.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-panel glass-panel-hover">
              <MessageSquare className="w-8 h-8 text-purple-400 mb-4" />
              <h4 className="text-base font-bold text-white mb-2">AI Copilot Chat</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Query the virtual advisor: 'Can I miss Math tomorrow?' and get immediate data-driven tips.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-panel glass-panel-hover">
              <Bell className="w-8 h-8 text-cyan-400 mb-4" />
              <h4 className="text-base font-bold text-white mb-2">Smart Notifications</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Receive warnings when a subject drops close to the critical threshold before detention warnings hit.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-panel glass-panel-hover">
              <Calendar className="w-8 h-8 text-purple-400 mb-4" />
              <h4 className="text-base font-bold text-white mb-2">Timetable Scheduler</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Map your weekly schedule. See your classes for today and know where to go instantly.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-panel glass-panel-hover">
              <Layers className="w-8 h-8 text-cyan-400 mb-4" />
              <h4 className="text-base font-bold text-white mb-2">Semester Analytics</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Analyze trends, heatmaps, and weekly performance to spot attendance slippages early.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <section id="demo" className="py-20 border-t border-white/5 bg-slate-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Context/Explanation */}
            <div className="lg:col-span-5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-purple-400">Interactive Engine</h2>
              <p className="mt-3 text-3xl font-extrabold text-white leading-tight">
                Try the attendance engine live
              </p>
              <p className="mt-4 text-slate-400">
                Adjust the sliders to see our logic formulas update in real time. We calculate your current metrics, run prediction simulations, and output safety indicators instantly.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 font-bold text-xs">1</div>
                  <span className="text-sm text-slate-300">Set your university requirement limit</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 font-bold text-xs">2</div>
                  <span className="text-sm text-slate-300">Input classes conducted and attended</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 font-bold text-xs">3</div>
                  <span className="text-sm text-slate-300">Simulate planned bunks and get immediate safety analysis</span>
                </div>
              </div>
            </div>

            {/* Interactive Widget */}
            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 rounded-2xl glass-panel relative">
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[10px] text-emerald-400 font-mono">LIVE CALCULATION</span>
                </div>

                <h3 className="text-lg font-bold text-white mb-6">Attendance Simulator</h3>

                {/* Input Fields / Sliders */}
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-300 font-medium">Classes Attended</span>
                      <span className="text-white font-bold">{attended} classes</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setAttended((prev) => Math.max(0, prev - 1))}
                        className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={attended}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setAttended(val);
                          if (val > conducted) setConducted(val);
                        }}
                        className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                      <button
                        onClick={() => {
                          setAttended((prev) => prev + 1);
                          if (attended >= conducted) setConducted((prev) => prev + 1);
                        }}
                        className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-300 font-medium">Total Classes Conducted</span>
                      <span className="text-white font-bold">{conducted} classes</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setConducted((prev) => Math.max(attended, prev - 1))}
                        className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="range"
                        min={attended}
                        max="100"
                        value={conducted}
                        onChange={(e) => setConducted(Number(e.target.value))}
                        className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                      <button
                        onClick={() => setConducted((prev) => prev + 1)}
                        className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2">Planned Future Bunks</label>
                      <select
                        value={futureBunks}
                        onChange={(e) => setFutureBunks(Number(e.target.value))}
                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:border-purple-500 outline-none"
                      >
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <option key={num} value={num} className="bg-slate-950">
                            {num} classes
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2">Minimum Requirement</label>
                      <select
                        value={target}
                        onChange={(e) => setTarget(Number(e.target.value))}
                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:border-purple-500 outline-none"
                      >
                        <option value={75} className="bg-slate-950">75% (Standard)</option>
                        <option value={80} className="bg-slate-950">80% (VTU / SRM)</option>
                        <option value={85} className="bg-slate-950">85% (LPU / Amity)</option>
                        <option value={90} className="bg-slate-950">90% (Strict)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Outputs Display */}
                <div className="mt-8 pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Current Attendance</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-2xl font-extrabold text-white">
                        {currentPercentage.toFixed(1)}%
                      </span>
                    </div>
                    <span className={`text-[10px] font-bold ${currentPercentage >= target ? "text-emerald-400" : "text-red-400"} block mt-1`}>
                      {currentPercentage >= target ? "Above criteria" : "Critical boundary"}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Projected Attendance</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className={`text-2xl font-extrabold ${futurePercentage >= target ? "text-cyan-400" : "text-amber-400"}`}>
                        {futurePercentage.toFixed(1)}%
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      After planned bunks
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Safe Bunks Remaining</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className={`text-2xl font-extrabold ${safeBunks > 0 ? "text-emerald-400" : "text-slate-400"}`}>
                        {safeBunks}
                      </span>
                      <span className="text-xs text-slate-400">classes</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      {safeBunks > 0 ? "You can safely skip" : "No bunks available"}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Recovery Needed</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className={`text-2xl font-extrabold ${recoveryClasses > 0 ? "text-red-400" : "text-emerald-400"}`}>
                        {recoveryClasses}
                      </span>
                      <span className="text-xs text-slate-400">classes</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      {recoveryClasses > 0 ? "Attend consecutively" : "No recovery needed"}
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <Link
                    href="/register"
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold p-4 rounded-xl hover:opacity-90 transition-opacity"
                  >
                    Unlock Full Subject Sync
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Metric Section */}
      <section className="py-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
                10M+
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Simulations Run
              </div>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                99.8%
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Uptime Integrity
              </div>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400">
                95%
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Prediction Accuracy
              </div>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-orange-400">
                75%
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Standard Compliant
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 border-t border-white/5 bg-slate-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-purple-400">Simple Pricing</h2>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white">
              Choose the perfect plan for your semester
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
            {/* Free Tier */}
            <div className="p-8 rounded-2xl glass-panel flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block mb-1">FREE</span>
                <h3 className="text-xl font-bold text-white mb-4">Starter Pack</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">₹0</span>
                  <span className="text-slate-400 text-xs">/ semester</span>
                </div>
                <ul className="space-y-3.5 text-slate-300 text-sm mb-8">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Track up to 4 subjects</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Basic Attendance Engine</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Manual calculations dashboard</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/register"
                className="w-full text-center py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl border border-white/10 hover:border-white/20 transition-all text-sm block"
              >
                Get Started
              </Link>
            </div>

            {/* Pro Tier (Featured) */}
            <div className="p-8 rounded-2xl glass-panel-glow border-purple-500 relative flex flex-col justify-between transform md:scale-105 shadow-xl shadow-purple-900/10">
              <div className="absolute -top-3 right-6 bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full">
                Most Popular
              </div>

              <div>
                <span className="text-xs font-semibold text-purple-300 block mb-1">PRO</span>
                <h3 className="text-xl font-bold text-white mb-4">Smart Student</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">₹199</span>
                  <span className="text-slate-400 text-xs">/ semester</span>
                </div>
                <ul className="space-y-3.5 text-slate-300 text-sm mb-8">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Track unlimited subjects</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Full Predictor & Sliders</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Weekly timetable sync</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>SMS / WhatsApp Alerts</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/register"
                className="w-full text-center py-3 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold rounded-xl hover:opacity-90 transition-all text-sm block"
              >
                Go Pro Now
              </Link>
            </div>

            {/* Premium AI Tier */}
            <div className="p-8 rounded-2xl glass-panel flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-cyan-300 block mb-1">PREMIUM AI</span>
                <h3 className="text-xl font-bold text-white mb-4">Academic Master</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">₹399</span>
                  <span className="text-slate-400 text-xs">/ semester</span>
                </div>
                <ul className="space-y-3.5 text-slate-300 text-sm mb-8">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Everything in Pro Plan</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>AI Copilot Virtual Advisor</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Smart Recovery Engine recommendations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Detention insurance safety shield</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/register"
                className="w-full text-center py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl border border-white/10 hover:border-white/20 transition-all text-sm block"
              >
                Go Premium AI
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400">Got Questions?</h2>
            <p className="mt-3 text-3xl font-extrabold text-white">
              Frequently Asked Questions
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={index} className="rounded-xl glass-panel overflow-hidden transition-all">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                  >
                    <span className="font-bold text-white text-sm sm:text-base">{faq.question}</span>
                    <span className="p-1 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-colors">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="p-6 pt-0 border-t border-white/5 text-sm text-slate-400 leading-relaxed">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 border-t border-white/5 relative bg-gradient-to-b from-transparent to-purple-950/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Ready to secure your attendance?
          </h2>
          <p className="mt-6 text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">
            Join thousands of college students planning their skip days safely. It takes 30 seconds to set up.
          </p>
          <div className="mt-10">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 via-purple-700 to-cyan-500 text-white font-bold px-10 py-5 rounded-xl hover:opacity-90 shadow-xl shadow-purple-500/25 transition-all transform hover:-translate-y-0.5"
            >
              Get Started for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-slate-500 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-purple-600 flex items-center justify-center font-bold text-white text-xs">
              B
            </div>
            <span className="font-bold text-slate-300">BunkWise AI</span>
          </div>

          <div>
            © {new Date().getFullYear()} BunkWise AI. Built for college students. All rights reserved.
          </div>

          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
