"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Plus, Clock, MapPin, User, Trash2, Edit2, AlertCircle } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Subject, TimetableEntry } from "@/lib/types";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export default function TimetablePage() {
  const [subjects] = useLocalStorage<Subject[]>("bunkwise-subjects", []);
  const [timetable, setTimetable] = useLocalStorage<TimetableEntry[]>("bunkwise-timetable", []);

  // Sync state for active tab day
  const [activeDay, setActiveDay] = useState<typeof DAYS[number]>("Monday");

  // Modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimetableEntry | null>(null);

  // Form controls
  const [subjectId, setSubjectId] = useState("");
  const [room, setRoom] = useState("");
  const [time, setTime] = useState("09:00 AM - 10:00 AM");
  const [day, setDay] = useState<typeof DAYS[number]>("Monday");
  const [formError, setFormError] = useState("");

  // Seed default timetable values if empty
  useEffect(() => {
    if (timetable.length === 0 && subjects.length > 0) {
      const defaultSlots: TimetableEntry[] = [
        { id: "s1", day: "Monday", subjectId: "1", subjectName: "Mathematics (MA-201)", room: "LT-102", faculty: "Dr. K. Sharma", time: "09:00 AM - 10:00 AM" },
        { id: "s2", day: "Monday", subjectId: "2", subjectName: "Computer Networks (CS-203)", room: "LT-304", faculty: "Prof. R. Sen", time: "11:00 AM - 12:00 PM" },
        { id: "s3", day: "Tuesday", subjectId: "3", subjectName: "Operating Systems (CS-204)", room: "LT-201", faculty: "Dr. A. Gupta", time: "10:00 AM - 11:00 AM" },
        { id: "s4", day: "Wednesday", subjectId: "1", subjectName: "Mathematics (MA-201)", room: "LT-102", faculty: "Dr. K. Sharma", time: "09:00 AM - 10:00 AM" },
        { id: "s5", day: "Thursday", subjectId: "4", subjectName: "Physics Lab (PY-202)", room: "Lab-4", faculty: "Prof. S. Varma", time: "02:00 PM - 04:00 PM" },
        { id: "s6", day: "Friday", subjectId: "5", subjectName: "Digital Logic Design (EC-201)", room: "LT-105", faculty: "Prof. M. Reddy", time: "01:00 PM - 02:00 PM" },
        { id: "s7", day: "Saturday", subjectId: "2", subjectName: "Computer Networks (CS-203)", room: "LT-304", faculty: "Prof. R. Sen", time: "10:00 AM - 11:00 AM" },
      ];
      setTimetable(defaultSlots);
    }
  }, [subjects, timetable.length, setTimetable]);

  const openAddModal = () => {
    setEditingSlot(null);
    setSubjectId(subjects[0]?.id || "");
    setRoom("");
    setTime("09:00 AM - 10:00 AM");
    setDay(activeDay);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (slot: TimetableEntry) => {
    setEditingSlot(slot);
    setSubjectId(slot.subjectId);
    setRoom(slot.room);
    setTime(slot.time);
    setDay(slot.day);
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!subjectId) {
      setFormError("Please select a subject.");
      return;
    }

    const selectedSub = subjects.find((s) => s.id === subjectId);
    if (!selectedSub) {
      setFormError("Selected subject not found.");
      return;
    }

    if (editingSlot) {
      // Edit
      setTimetable((prev) =>
        prev.map((t) =>
          t.id === editingSlot.id
            ? {
                ...t,
                subjectId,
                subjectName: selectedSub.name,
                room: room.trim(),
                faculty: selectedSub.faculty,
                time: time.trim(),
                day,
              }
            : t
        )
      );
    } else {
      // Add
      const newSlot: TimetableEntry = {
        id: Math.random().toString(36).substring(2, 9),
        day,
        subjectId,
        subjectName: selectedSub.name,
        room: room.trim(),
        faculty: selectedSub.faculty,
        time: time.trim(),
      };
      setTimetable((prev) => [...prev, newSlot]);
    }

    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this class slot?")) {
      setTimetable((prev) => prev.filter((t) => t.id !== id));
    }
  };

  // Filter slots for active day
  const dailySlots = timetable
    .filter((t) => t.day === activeDay)
    // Simple sort based on start time hour (very approximate for display order)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-8">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Class Timetable</h1>
          <p className="text-slate-400 text-sm mt-1">
            Plan your weekly lecture schedule. Used by AI Copilot to check skip days.
          </p>
        </div>
        {subjects.length > 0 && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-semibold px-5 py-3 rounded-xl hover:opacity-90 shadow-lg shadow-purple-500/10 transition-all text-sm self-start sm:self-auto"
          >
            <Plus className="w-4.5 h-4.5" />
            Add Class Slot
          </button>
        )}
      </div>

      {subjects.length === 0 ? (
        <div className="p-12 text-center rounded-2xl glass-panel text-slate-500 text-sm font-semibold max-w-xl mx-auto">
          <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="mb-2">No subjects available.</p>
          <p className="text-slate-400 text-xs mb-6">
            You must add course subjects on the subjects tab before setting up a timetable.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Day Selection Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/5 no-scrollbar">
            {DAYS.map((dayName) => {
              const count = timetable.filter((t) => t.day === dayName).length;
              const isActive = activeDay === dayName;
              return (
                <button
                  key={dayName}
                  onClick={() => setActiveDay(dayName)}
                  className={`px-5 py-3 rounded-xl text-sm font-semibold shrink-0 transition-all flex items-center gap-2 relative ${
                    isActive
                      ? "text-white"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="timetable-day-active"
                      className="absolute inset-0 bg-white/5 border border-white/10 rounded-xl pointer-events-none"
                    />
                  )}
                  <span>{dayName}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isActive ? "bg-purple-600 text-white" : "bg-slate-900 text-slate-500"
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Daily Schedule Display */}
          {dailySlots.length === 0 ? (
            <div className="py-16 text-center rounded-2xl glass-panel text-slate-500 text-sm font-semibold max-w-lg mx-auto">
              <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="mb-2">No classes scheduled for {activeDay}.</p>
              <p className="text-slate-400 text-xs mb-6">
                Tap Add Class Slot to register a slot.
              </p>
              <button
                onClick={openAddModal}
                className="px-4 py-2 bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-lg hover:bg-purple-500/20 text-xs font-bold transition-all"
              >
                Schedule Class
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dailySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="p-5 rounded-2xl glass-panel relative flex items-start justify-between gap-4 group"
                >
                  <div className="space-y-3">
                    {/* Subject name */}
                    <h3 className="font-bold text-white text-base">{slot.subjectName}</h3>
                    
                    {/* Details row */}
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-purple-400" />
                        {slot.time}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                        {slot.room || "LT"}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {slot.faculty || "Faculty"}
                      </span>
                    </div>
                  </div>

                  {/* Actions buttons on hover */}
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal(slot)}
                      className="p-2 rounded-lg bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(slot.id)}
                      className="p-2 rounded-lg bg-red-500/5 border border-red-500/10 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Dialog */}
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

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md p-6 rounded-2xl glass-panel relative z-10"
            >
              <h3 className="text-lg font-bold text-white mb-4">
                {editingSlot ? "Edit Class Slot" : "Add Class Slot"}
              </h3>

              {formError && (
                <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                    Select Subject
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:border-purple-500 outline-none"
                    required
                  >
                    <option value="">-- Choose Course --</option>
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                      Day
                    </label>
                    <select
                      value={day}
                      onChange={(e) => setDay(e.target.value as typeof DAYS[number])}
                      className="w-full p-3 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:border-purple-500 outline-none"
                    >
                      {DAYS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                      Room / Hall
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. LT-102"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                    Time Interval
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 09:00 AM - 10:00 AM"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                    required
                  />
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
                    Save Slot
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
