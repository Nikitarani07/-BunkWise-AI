"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, User, GraduationCap, ArrowRight, ShieldAlert } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [college, setCollege] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name || !college || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    // Mock API signup request
    setTimeout(() => {
      setLoading(false);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("bunkwise-user-email", email);
        window.localStorage.setItem(
          "bunkwise-settings",
          JSON.stringify({
            name,
            college,
            targetAttendance: 75,
            email,
            notifications: true,
          })
        );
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
    <div className="relative min-h-screen flex items-center justify-center bg-[#030308] px-4 overflow-hidden py-12">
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
          <h2 className="text-2xl font-extrabold text-white">Create an Account</h2>
          <p className="text-slate-400 text-xs mt-1">Join BunkWise and skip classes responsibly</p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-3 mb-6 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Aryan Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              College/University
            </label>
            <div className="relative">
              <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="BITS Pilani / VIT University"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm"
                required
              />
            </div>
          </div>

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
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              Password
            </label>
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
            className="w-full mt-4 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold p-3.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Create Account
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
