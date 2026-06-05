"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Bot, User, Trash2, Calendar, BookOpen, AlertTriangle } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Subject, UserSettings, ChatMessage, TimetableEntry } from "@/lib/types";
import { calculateAttendancePercentage, calculateSafeBunks, calculateRecoveryClasses } from "@/lib/attendance";

export default function CopilotPage() {
  const [subjects] = useLocalStorage<Subject[]>("bunkwise-subjects", []);
  const [settings] = useLocalStorage<UserSettings>("bunkwise-settings", {
    name: "Demo Student",
    college: "BITS Pilani",
    targetAttendance: 75,
    email: "demo@college.edu",
    notifications: true,
  });

  const [timetable] = useLocalStorage<TimetableEntry[]>("bunkwise-timetable", []);

  const [messages, setMessages] = useLocalStorage<ChatMessage[]>("bunkwise-chat", [
    {
      id: "welcome",
      sender: "assistant",
      text: `Hi ${settings.name.split(" ")[0]}! I'm your BunkWise AI Copilot. I have analyzed your courses at ${settings.college}. Ask me any questions about skipping tomorrow, safe bunks, or recovery plans.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Dynamic responder logic using local database
  const generateAIResponse = (query: string): string => {
    const q = query.toLowerCase();
    const target = settings.targetAttendance;

    if (subjects.length === 0) {
      return "It looks like you haven't added any subjects yet. Please add your subjects on the Subjects page first so I can analyze your attendance data!";
    }

    // 1. Can I skip tomorrow?
    if (q.includes("skip tomorrow") || q.includes("miss tomorrow") || q.includes("bunk tomorrow")) {
      // Find what classes are scheduled for tomorrow.
      // Since tomorrow depends on the day of the week, let's look up tomorrow's day name.
      const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const tomorrowIndex = (new Date().getDay() + 1) % 7;
      const tomorrowDay = days[tomorrowIndex];

      if (tomorrowDay === "Sunday") {
        return "Tomorrow is Sunday! No classes are scheduled. Enjoy your weekend!";
      }

      // Filter timetable entries for tomorrow
      const classesTomorrow = timetable.filter((t) => t.day === tomorrowDay);

      if (classesTomorrow.length === 0) {
        return `Based on your timetable, you have no classes scheduled for tomorrow (${tomorrowDay}). You're free!`;
      }

      let responseText = `Tomorrow (${tomorrowDay}), you have ${classesTomorrow.length} scheduled class(es):\n`;
      let canBunkAll = true;
      let criticalDetails = "";

      classesTomorrow.forEach((slot) => {
        const sub = subjects.find((s) => s.id === slot.subjectId);
        if (sub) {
          const pct = calculateAttendancePercentage(sub.attended, sub.conducted);
          const safe = calculateSafeBunks(sub.attended, sub.conducted, target);
          if (safe > 0) {
            criticalDetails += `- **${sub.name}** (Room ${slot.room}): SAFE. You have ${safe} safe bunk(s) left. (Current: ${pct.toFixed(0)}%)\n`;
          } else {
            canBunkAll = false;
            const rec = calculateRecoveryClasses(sub.attended, sub.conducted, target);
            criticalDetails += `- **${sub.name}** (Room ${slot.room}): DANGER! Below threshold. You need to attend ${rec} consecutive classes. (Current: ${pct.toFixed(0)}%)\n`;
          }
        } else {
          criticalDetails += `- **${slot.subjectName}** (Room ${slot.room}): Status unknown (Not logged in subjects list)\n`;
        }
      });

      responseText += criticalDetails;
      if (canBunkAll) {
        responseText += "\nVerdict: **Yes, you can skip.** All scheduled courses tomorrow have a safe attendance buffer. Go ahead and take a break!";
      } else {
        responseText += "\nVerdict: **No, do NOT skip all classes.** One or more classes scheduled tomorrow are in a critical state. I highly recommend attending the highlighted warning sessions.";
      }

      return responseText;
    }

    // 2. How many classes can I miss? / safe bunks
    if (q.includes("how many classes") || q.includes("can i miss") || q.includes("safe bunk") || q.includes("bunk limit")) {
      let responseText = "Here is your subject-by-subject safe bunk audit:\n";
      let hasBunks = false;

      subjects.forEach((sub) => {
        const bunks = calculateSafeBunks(sub.attended, sub.conducted, target);
        const pct = calculateAttendancePercentage(sub.attended, sub.conducted);
        if (bunks > 0) {
          hasBunks = true;
          responseText += `- **${sub.name}**: **${bunks} classes** can be safely bunked. (Current: ${pct.toFixed(0)}%)\n`;
        } else {
          responseText += `- **${sub.name}**: **0 classes**. Currently at risk or borderline. (Current: ${pct.toFixed(0)}%)\n`;
        }
      });

      if (hasBunks) {
        responseText += "\nYou are currently in good standing in several courses. Plan skips strategically!";
      } else {
        responseText += "\nVerdict: You have 0 buffer capacity across all subjects. Skip days are locked.";
      }

      return responseText;
    }

    // 3. Which subject is risky? / risk subjects
    if (q.includes("risky") || q.includes("risk") || q.includes("danger") || q.includes("borderline")) {
      const riskSubs = subjects.filter((s) => {
        const pct = calculateAttendancePercentage(s.attended, s.conducted);
        return pct < target;
      });

      if (riskSubs.length === 0) {
        return "Awesome news! None of your subjects are below your target threshold. Your academic standing is 100% healthy.";
      }

      let responseText = `You have **${riskSubs.length} subject(s)** below the ${target}% threshold:\n\n`;
      riskSubs.forEach((sub) => {
        const pct = calculateAttendancePercentage(sub.attended, sub.conducted);
        const rec = calculateRecoveryClasses(sub.attended, sub.conducted, target);
        responseText += `- **${sub.name}**: Currently **${pct.toFixed(1)}%**. You need to attend **${rec} consecutive classes** to recover.\n`;
      });

      responseText += "\nMake sure to attend these sessions next week to avoid exam detention.";
      return responseText;
    }

    // 4. How can I recover? / recovery plan
    if (q.includes("recover") || q.includes("recovery") || q.includes("plan") || q.includes("fix")) {
      const riskSubs = subjects.filter((s) => {
        const pct = calculateAttendancePercentage(s.attended, s.conducted);
        return pct < target;
      });

      if (riskSubs.length === 0) {
        return "You are already meeting your target limits. No recovery steps are needed right now!";
      }

      let responseText = "Here is your attendance recovery roadmap:\n\n";
      riskSubs.forEach((sub) => {
        const rec = calculateRecoveryClasses(sub.attended, sub.conducted, target);
        responseText += `- **${sub.name}**: Attend **${rec} consecutive classes** to reach ${target}%.\n`;
      });
      responseText += "\nRecommendation: Do not log any absences in these courses. Set up automatic calendar notifications so you don't miss these lectures.";
      return responseText;
    }

    // Fallback response with live metrics overview
    const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
    const totalConducted = subjects.reduce((sum, s) => sum + s.conducted, 0);
    const overallPercentage = totalConducted > 0 ? (totalAttended / totalConducted) * 100 : 100;

    return `I parsed your request, but I'm best equipped to answer attendance queries. Here is your current overall attendance: **${overallPercentage.toFixed(1)}%**.
Try asking:
- "Can I skip tomorrow?"
- "How many classes can I miss?"
- "Which subject is risky?"
- "How can I recover my attendance?"`;
  };

  const handleSendMessage = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    // AI typing delay simulation
    setTimeout(() => {
      const aiResponseText = generateAIResponse(textToSend);
      const aiMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "assistant",
        text: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1000);
  };

  const clearChat = () => {
    if (confirm("Clear conversation log?")) {
      setMessages([
        {
          id: "welcome",
          sender: "assistant",
          text: `Hi ${settings.name.split(" ")[0]}! I've cleared our chat history. How can I help you plan your attendance today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  };

  const presets = [
    "Can I skip tomorrow?",
    "How many classes can I miss?",
    "Which subject is risky?",
    "How can I recover attendance?",
  ];

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col justify-between space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">AI Copilot Chat</h1>
          <p className="text-slate-400 text-sm mt-1">
            Dynamic attendance analytics advisor answering your questions in real time.
          </p>
        </div>
        <button
          onClick={clearChat}
          className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-red-400 hover:bg-red-500/5 transition-colors"
        >
          <Trash2 className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Main chat window layout */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
        {/* Chat area */}
        <div className="lg:col-span-3 rounded-2xl glass-panel flex flex-col justify-between overflow-hidden relative">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((msg) => {
              const isAI = msg.sender === "assistant";
              return (
                <div key={msg.id} className={`flex gap-3 max-w-[85%] ${isAI ? "mr-auto" : "ml-auto flex-row-reverse"}`}>
                  <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold ${
                    isAI ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-200 border border-white/5"
                  }`}>
                    {isAI ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                  </div>

                  <div className={`p-4 rounded-2xl border text-sm leading-relaxed ${
                    isAI
                      ? "bg-slate-900/60 border-white/5 text-slate-200"
                      : "bg-purple-600/10 border-purple-500/20 text-purple-200"
                  }`}>
                    <div className="whitespace-pre-line">{msg.text}</div>
                    <span className="text-[9px] text-slate-500 block text-right mt-1.5 font-mono uppercase">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-3 max-w-[85%] mr-auto">
                <div className="w-8 h-8 rounded-lg shrink-0 bg-purple-600 text-white flex items-center justify-center text-xs font-bold">
                  <Bot className="w-4.5 h-4.5" />
                </div>
                <div className="p-4 rounded-2xl border bg-slate-900/60 border-white/5 text-slate-400 text-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Form input */}
          <div className="p-4 border-t border-white/5 bg-slate-950/40">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="flex gap-3"
            >
              <input
                type="text"
                placeholder="Ask BunkWise AI, e.g., 'Can I skip tomorrow?'..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl glass-input text-sm"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-purple-600 to-cyan-500 text-white p-3 rounded-xl hover:opacity-90 transition-opacity"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Suggestions sidebar */}
        <div className="rounded-2xl glass-panel p-6 space-y-6">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
              Suggestions
            </span>
            <h3 className="text-sm font-bold text-white mb-2">Preset Questions</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tap any standard preset question below to quickly run analyses on your live attendance records.
            </p>
          </div>

          <div className="space-y-2.5">
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => handleSendMessage(preset)}
                className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/5 hover:border-purple-500/20 text-xs text-slate-300 hover:text-white transition-all hover:bg-slate-900/60"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-white/5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">
              Context Analyzed
            </span>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                  Subjects:
                </span>
                <span className="font-bold text-white">{subjects.length} courses</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  Timetable:
                </span>
                <span className="font-bold text-white">{timetable.length} slots</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  Threshold:
                </span>
                <span className="font-bold text-white">{settings.targetAttendance}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
