export interface Subject {
  id: string;
  name: string;
  faculty: string;
  attended: number;
  conducted: number;
  history: {
    id: string;
    date: string; // ISO format
    status: "present" | "absent";
  }[];
}

export interface TimetableEntry {
  id: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  subjectId: string;
  subjectName: string;
  room: string;
  faculty: string;
  time: string; // e.g. "09:00 AM - 10:00 AM"
}

export interface UserSettings {
  name: string;
  college: string;
  targetAttendance: number; // e.g., 75 or 85
  email: string;
  notifications: boolean;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}
