"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  GraduationCap,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Subject, UserSettings } from "@/lib/types";
import {
  calculateAttendancePercentage,
  calculateSafeBunks,
  calculateRecoveryClasses,
} from "@/lib/attendance";

export default function SubjectsPage() {
  const [subjects, setSubjects] = useLocalStorage<Subject[]>("bunkwise-subjects", []);
  const [settings] = useLocalStorage<UserSettings>("bunkwise-settings", {
    name: "Demo Student",
    college: "BITS Pilani",
    targetAttendance: 75,
    email: "demo@college.edu",
    notifications: true,
  });

  const target = settings.targetAttendance;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [faculty, setFaculty] = useState("");
  const [attended, setAttended] = useState(0);
  const [conducted, setConducted] = useState(0);
  const [formError, setFormError] = useState("");

  const openAddModal = () => {
    setEditingSubject(null);
    setName("");
    setFaculty("");
    setAttended(0);
    setConducted(0);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setName(subject.name);
    setFaculty(subject.faculty);
    setAttended(subject.attended);
    setConducted(subject.conducted);
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Subject name is required.");
      return;
    }
    if (attended > conducted) {
      setFormError("Attended classes cannot be greater than conducted classes.");
      return;
    }

    if (editingSubject) {
      // Edit mode
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === editingSubject.id
            ? { ...s, name: name.trim(), faculty: faculty.trim(), attended, conducted }
            : s
        )
      );
    } else {
      // Add mode
      const newSubject: Subject = {
        id: Math.random().toString(36).substring(2, 9),
        name: name.trim(),
        faculty: faculty.trim(),
        attended,
        conducted,
        history: [],
      };
      setSubjects((prev) => [...prev, newSubject]);
    }

    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this subject?")) {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      // Also delete from timetable references if any
      const existingTimetable = window.localStorage.getItem("bunkwise-timetable");
      if (existingTimetable) {
        try {
          const timetable = JSON.parse(existingTimetable);
          const updated = timetable.filter((t: any) => t.subjectId !== id);
          window.localStorage.setItem("bunkwise-timetable", JSON.stringify(updated));
        } catch (e) {
          console.error(e);
        }
      }
    }
  };

  // Quick Action triggers
  const markPresent = (id: string) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const newHistory = [
            { id: Math.random().toString(36).substring(2, 9), date: new Date().toISOString(), status: "present" as const },
            ...s.history,
          ];
          return {
            ...s,
            attended: s.attended + 1,
            conducted: s.conducted + 1,
            history: newHistory.slice(0, 10), // Limit history array
          };
        }
        return s;
      })
    );
  };

  const markAbsent = (id: string) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const newHistory = [
            { id: Math.random().toString(36).substring(2, 9), date: new Date().toISOString(), status: "absent" as const },
            ...s.history,
          ];
          return {
            ...s,
            conducted: s.conducted + 1,
            history: newHistory.slice(0, 10),
          };
        }
        return s;
      })
    );
  };

  return (
    <div className="space-y-8">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Course Subjects</h1>
          <p className="text-slate-400 text-sm mt-1">
            Track and log daily logs for individual college courses.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-semibold px-5 py-3 rounded-xl hover:opacity-90 shadow-lg shadow-purple-500/10 transition-all text-sm self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" />
          Add Subject
        </button>
      </div>

      {/* Grid of Subject Cards */}
      {subjects.length === 0 ? (
        <div className="p-12 text-center rounded-2xl glass-panel text-slate-500 text-sm font-semibold max-w-xl mx-auto">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="mb-2">No subjects registered yet.</p>
          <p className="text-slate-400 text-xs mb-6">
            Add a course subject to begin monitoring attendance ratios.
          </p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-lg hover:bg-purple-500/20 text-xs transition-all"
          >
            Create First Subject
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((sub) => {
            const pct = calculateAttendancePercentage(sub.attended, sub.conducted);
            const isUnder = pct < target;
            const safeBunks = calculateSafeBunks(sub.attended, sub.conducted, target);
            const recovery = calculateRecoveryClasses(sub.attended, sub.conducted, target);

            return (
              <motion.div
                key={sub.id}
                layoutId={`subject-card-${sub.id}`}
                className="p-6 rounded-2xl glass-panel relative overflow-hidden flex flex-col justify-between"
              >
                {/* Background lighting */}
                <div className={`absolute top-0 right-0 w-28 h-28 rounded-full blur-[80px] pointer-events-none ${
                  isUnder ? "bg-red-500/5" : "bg-purple-500/5"
                }`} />

                <div>
                  {/* Card Title */}
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-base truncate">{sub.name}</h3>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1.5 truncate">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span className="truncate">{sub.faculty || "Staff Faculty"}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEditModal(sub)}
                        className="p-2 rounded-lg bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(sub.id)}
                        className="p-2 rounded-lg bg-red-500/5 border border-red-500/10 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Calculations Display */}
                  <div className="flex items-baseline gap-2 mt-4 mb-2">
                    <span className={`text-4xl font-extrabold tracking-tight ${
                      isUnder ? "text-red-400" : "text-emerald-400"
                    }`}>
                      {pct.toFixed(0)}%
                    </span>
                    <span className="text-slate-400 text-xs">attendance</span>
                  </div>

                  {/* Slider simulation preview bar */}
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mb-6">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isUnder ? "bg-red-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Progress info summary */}
                  <div className="grid grid-cols-2 gap-4 p-3 rounded-xl bg-slate-900/40 border border-white/5 text-xs mb-6">
                    <div>
                      <span className="text-slate-500 text-[10px] block">CLASSES LOGGED</span>
                      <span className="text-slate-200 font-bold mt-1 block">
                        {sub.attended} of {sub.conducted}
                      </span>
                    </div>
                    <div>
                      {isUnder ? (
                        <>
                          <span className="text-red-400 text-[10px] block font-bold">RECOVERY NEEDED</span>
                          <span className="text-red-300 font-bold mt-1 block flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {recovery} classes
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-emerald-400 text-[10px] block font-bold">SAFE TO BUNK</span>
                          <span className="text-emerald-300 font-bold mt-1 block flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" />
                            {safeBunks} classes
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Attend Present/Absent Actions */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/5">
                  <button
                    onClick={() => markAbsent(sub.id)}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-red-500/10 hover:border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 text-xs font-bold transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                    Bunked Class
                  </button>
                  <button
                    onClick={() => markPresent(sub.id)}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-emerald-500/10 hover:border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 hover:text-emerald-300 text-xs font-bold transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Attended Class
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal Dialog for Add/Edit */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 bg-black"
            />

            {/* Content box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md p-6 rounded-2xl glass-panel relative z-10"
            >
              <h3 className="text-lg font-bold text-white mb-4">
                {editingSubject ? "Edit Subject" : "Add New Subject"}
              </h3>

              {formError && (
                <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mathematics (MA-201)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                    Faculty Coordinator
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. K. Sharma"
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                      Classes Attended
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={attended}
                      onChange={(e) => setAttended(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                      Total Conducted
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={conducted}
                      onChange={(e) => setConducted(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/5 text-slate-400 hover:text-white transition-colors text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 text-white hover:opacity-95 transition-opacity text-xs font-bold"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
