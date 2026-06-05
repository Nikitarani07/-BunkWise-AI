"use client";

import { useState } from "react";
import { User, Bell, Sliders, ShieldAlert, Sparkles, CheckCircle2 } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { UserSettings } from "@/lib/types";

export default function SettingsPage() {
  const [settings, setSettings] = useLocalStorage<UserSettings>("bunkwise-settings", {
    name: "Demo Student",
    college: "BITS Pilani",
    targetAttendance: 75,
    email: "demo@college.edu",
    notifications: true,
  });

  const [name, setName] = useState(settings.name);
  const [college, setCollege] = useState(settings.college);
  const [email, setEmail] = useState(settings.email);
  const [target, setTarget] = useState(settings.targetAttendance);
  const [notifications, setNotifications] = useState(settings.notifications);

  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);

    setSettings({
      name: name.trim(),
      college: college.trim(),
      email: email.trim(),
      targetAttendance: target,
      notifications,
    });

    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleReset = () => {
    if (
      confirm(
        "Are you sure you want to reset all subjects, timetables, and logs? This action is irreversible."
      )
    ) {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("bunkwise-subjects");
        window.localStorage.removeItem("bunkwise-timetable");
        window.localStorage.removeItem("bunkwise-chat");
        window.location.reload();
      }
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Account Settings</h1>
        <p className="text-slate-400 text-sm mt-1">
          Adjust your profile info, target attendance metrics, and notification frequencies.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-emerald-400 text-xs flex items-center gap-2 font-semibold animate-pulse">
          <CheckCircle2 className="w-5 h-5" />
          <span>Settings changes saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Card */}
        <div className="p-6 sm:p-8 rounded-2xl glass-panel relative overflow-hidden space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-white/5">
            <User className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Profile Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                Student Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                College/University
              </label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                required
              />
            </div>
          </div>
        </div>

        {/* Global Threshold Rules */}
        <div className="p-6 sm:p-8 rounded-2xl glass-panel relative overflow-hidden space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-white/5">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">Attendance Criteria Rules</h2>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-300 font-semibold">Target Threshold Attendance</span>
                <span className="text-purple-400 font-bold">{target}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                step="5"
                value={target}
                onChange={(e) => setTarget(Number(e.target.value))}
                className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              * Note: Changing this threshold instantly updates your dashboard metrics, safe bunk margins, and recovery calculations.
            </p>
          </div>
        </div>

        {/* Notification alerts */}
        <div className="p-6 sm:p-8 rounded-2xl glass-panel relative overflow-hidden space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-white/5">
            <Bell className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Alert Notifications</h2>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-white mb-1">WhatsApp & Email Reminders</h3>
              <p className="text-slate-400 text-xs">
                Receive warning alerts on your phone when any subject drops near target limits.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white" />
            </label>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-5 py-3 border border-red-500/25 bg-red-500/5 hover:bg-red-500/10 text-red-400 rounded-xl text-xs font-bold transition-all"
          >
            <ShieldAlert className="w-4.5 h-4.5" />
            Delete All Data
          </button>

          <button
            type="submit"
            className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold rounded-xl hover:opacity-90 transition-opacity text-sm shadow-lg shadow-purple-500/10"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
