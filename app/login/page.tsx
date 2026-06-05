"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, ShieldAlert, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    // Mock API Auth request
    setTimeout(() => {
      setLoading(false);
      // Store dummy session
      if (typeof window !== "undefined") {
        window.localStorage.setItem("bunkwise-user-email", email);
        // Add a default set of subjects if not present to seed database
        const existingSubjects = window.localStorage.getItem("bunkwise-subjects");
        if (!existingSubjects) {
          const defaultSubjects = [
            { id: "1", name: "Mathematics (MA-201)", faculty: "Dr. K. Sharma", attended: 18, conducted: 22, history: [] },
            { id: "2", name: "Computer Networks (CS-203)", faculty: "Prof. R. Sen", attended: 14, conducted: 20, history: [] },
            { id: "3", name: "Operating Systems (CS-204)", faculty: "Dr. A. Gupta", attended: 12, conducted: 14, history: [] },
            { id: "4", name: "Physics Lab (PY-202)", faculty: "Prof. S. Varma", attended: 8, conducted: 10, history: [] },
            { id: "5", name: "Digital Logic Design (EC-201)", faculty: "Prof. M. Reddy", attended: 16, conducted: 18, history: [] }
          ];
          window.localStorage.setItem("bunkwise-subjects", JSON.stringify(defaultSubjects));
        }
      }
      router.push("/dashboard");
    }, 1200);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#030308] px-4 overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-1/4 left-1/3 w-[350px] h-[350px] bg-purple-900/15 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[350px] h-[350px] bg-cyan-900/15 rounded-full blur-[100px] pointer-events-none" />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 rounded-2xl glass-panel relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-lg">
              B
            </div>
            <span className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors">BunkWise AI</span>
          </Link>
          <h2 className="text-2xl font-extrabold text-white">Welcome Back</h2>
          <p className="text-slate-400 text-xs mt-1">Sign in to resume tracking your semester</p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-3 mb-6 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                type="email"
                placeholder="you@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[10px] text-purple-400 hover:text-purple-300 transition-colors font-semibold uppercase tracking-wider"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold p-3.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Mode notice */}
        <div className="mt-6 p-3 rounded-xl bg-purple-500/5 border border-purple-500/10 text-center">
          <span className="text-[10px] font-bold text-purple-300 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            DEMO ACCESS: Use any email & password
          </span>
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-slate-500">
          New to BunkWise?{" "}
          <Link href="/register" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
            Create an Account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
