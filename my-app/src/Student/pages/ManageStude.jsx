import React, { useState, useContext, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Sidebar from "../component/Sidebar";
import { ThemeContext } from "../context/ThemeContext";

/* Icons */
import {
  FaBookOpen,
  FaClock,
  FaCheckCircle,
  FaChartLine,
  FaBell,
  FaSearch,
  FaEllipsisV,
  FaChevronRight,
  FaTrophy,
  FaQuestionCircle,
  FaBars,
  FaTimes
} from "react-icons/fa";

/* --- Student Dashboard Data --- */
const studentData = {
  studentName: "Alex Johnson",
  activeQuizzes: 3,
  completedQuizzes: 12,
  averageScore: 84,
  upcomingQuizzes: [
    { id: 1, title: "Algebra Midterm", subject: "Mathematics", dueDate: "Tomorrow", duration: "45 mins" },
    { id: 2, title: "Chemistry Quiz", subject: "Science", dueDate: "In 3 days", duration: "30 mins" }
  ],
  recentResults: [
    { id: 1, title: "History Final", subject: "History", score: 92, date: "2025-07-10" },
    { id: 2, title: "Literature Test", subject: "English", score: 88, date: "2025-07-05" },
    { id: 3, title: "Physics Quiz", subject: "Science", score: 76, date: "2025-06-28" }
  ],
  leaderboard: [
    { rank: 1, name: "Sarah Miller", score: 95 },
    { rank: 2, name: "Alex Johnson", score: 92 },
    { rank: 3, name: "Michael Chen", score: 90 }
  ]
};

/* --- Student Quiz API Config --- */
const apiurl = "https://your-api-url.com/"; // Update this to your actual API URL
const normalizeBase = (base) =>
  typeof base === "string" ? base.replace(/\/+$/, "") + "/" : "/";
const API_ROOT = normalizeBase(apiurl);
const API_BASE = `${API_ROOT}quizzes`;

const resolveToken = () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));
    return userInfo?.token || "";
  } catch {
    return "";
  }
};
const resolveStudentId = () => {
  try {
    const u = JSON.parse(localStorage.getItem("userInfo"));
    return u?.id || u?.user?.id || null;
  } catch {
    return null;
  }
};
const makeHeaders = () => {
  const h = new Headers();
  h.set("Accept", "application/json");
  h.set("Content-Type", "application/json");
  const tk = resolveToken();
  if (tk) h.set("Authorization", `Bearer ${tk}`);
  return h;
};
const fetchJSON = async (url, opts = {}) => {
  const res = await fetch(url, { ...opts, headers: makeHeaders() });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      message = err?.message || err?.error || JSON.stringify(err);
    } catch {}
    throw new Error(message);
  }
  return res.json();
};

/* --- Utilities --- */
const parseDate = (v) => (v ? new Date(v) : null);
const fmt = (d) =>
  d
    ? new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(typeof d === "string" ? new Date(d) : d)
    : "-";

const statusOf = (quiz, now = new Date()) => {
  const start = parseDate(quiz?.start_time);
  const end = parseDate(quiz?.end_time);
  if (start && now < start) return "upcoming";
  if (start && end && now >= start && now <= end) return "ongoing";
  if (end && now > end) return "past";
  return "unknown";
};

/* --- Combined Component --- */
export default function HomePage() {
  const { theme } = useContext(ThemeContext);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Dashboard
  const {
    studentName,
    activeQuizzes,
    completedQuizzes,
    averageScore,
    upcomingQuizzes,
    recentResults,
    leaderboard
  } = studentData;

  // Quiz
  const [quizzes, setQuizzes] = useState([]);
  const [attemptsMap, setAttemptsMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchJSON(API_BASE);
      const list = Array.isArray(data) ? data : data?.data || [];
      setQuizzes(list);

      // Load attempts for current student
      const sid = resolveStudentId();
      if (sid) {
        const at = await fetchJSON(`${API_ROOT}students/${sid}/quizzes`);
        const rows = Array.isArray(at?.data) ? at.data : Array.isArray(at) ? at : [];
        const map = {};
        for (const r of rows) map[r.quiz_id] = r;
        setAttemptsMap(map);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to load quizzes";
      setError(msg);
      toast.error(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAttempt = (quiz) => {
    if (!quiz?.id) {
      toast.error("Quiz ID missing!");
      return;
    }
    navigate(`/quiz/${quiz.id}/login`);
  };
  const handleViewResult = (quiz) => {
    if (!quiz?.id) return;
    navigate(`/quiz/${quiz.id}/review`);
  };

  const now = useMemo(() => new Date(), [quizzes]);

  const filteredQuizzes = useMemo(() => {
    return quizzes
      .filter((q) => (statusFilter === "all" ? true : statusOf(q, now) === statusFilter))
      .filter((q) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return (
          q?.quiz_title?.toLowerCase().includes(s) ||
          q?.subject?.name?.toLowerCase().includes(s)
        );
      })
      .sort(
        (a, b) =>
          (parseDate(b.start_time)?.getTime() || 0) -
          (parseDate(a.start_time)?.getTime() || 0)
      );
  }, [quizzes, search, statusFilter, now]);

  const pageClass = theme === "dark" ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-800";
  const cardClass = theme === "dark" ? "bg-gray-700 border-gray-600" : "bg-white border-gray-200";

  return (
    <div className={`min-h-screen font-sans flex ${pageClass}`}>
      <Sidebar theme={theme} />

      <main className="flex-1 overflow-auto">
        {/* --- Dashboard Header --- */}
        <header className={`border-b p-4 sticky top-0 z-10 ${theme === "dark" ? "border-gray-600 bg-gray-800" : "border-gray-200 bg-white"}`}>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full max-w-md">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search quizzes, subjects..."
                className={`w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${theme === "dark" ? "bg-gray-600 text-white" : "bg-gray-100"}`}
              />
            </div>

            <div className="flex items-center gap-4">
              <button className={`relative p-2 rounded-full hover:${theme === "dark" ? "bg-gray-700" : "bg-gray-100"}`}>
                <FaBell className={theme === "dark" ? "text-gray-200" : "text-gray-600"} />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className={`p-2 rounded-full hover:${theme === "dark" ? "bg-gray-700" : "bg-gray-100"}`}>
                <FaEllipsisV className={theme === "dark" ? "text-gray-200" : "text-gray-600"} />
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 md:p-8">
          {/* --- Welcome Section --- */}
          <section className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Welcome back, {studentName}!</h1>
            <p className={theme === "dark" ? "text-gray-300" : "text-gray-600"}>Ready for your next learning challenge?</p>
          </section>

          {/* --- Dashboard Stats --- */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <StudentStatCard title="Active Quizzes" value={activeQuizzes} change="+1 new" icon={<FaBookOpen className="text-indigo-600" />} color="bg-indigo-100" theme={theme} />
            <StudentStatCard title="Completed" value={completedQuizzes} change="2 this week" icon={<FaCheckCircle className="text-green-600" />} color="bg-green-100" theme={theme} />
            <StudentStatCard title="Average Score" value={`${averageScore}%`} change="+2% from last month" icon={<FaChartLine className="text-blue-600" />} color="bg-blue-100" theme={theme} />
          </section>

          {/* --- Upcoming Quizzes & Leaderboard --- */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className={`${cardClass} rounded-lg p-4 sm:p-6`}>
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold">Upcoming Quizzes</h2>
                <button className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">View all</button>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {upcomingQuizzes.length === 0 ? <p className={theme === "dark" ? "text-gray-300" : "text-gray-500"}>No upcoming quizzes.</p> : upcomingQuizzes.map(q => <QuizCard key={q.id} quiz={q} theme={theme} />)}
              </div>
            </div>

            <div className={`${cardClass} rounded-lg p-4 sm:p-6`}>
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold">Leaderboard</h2>
                <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">You're #2!</span>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {leaderboard.map(student => <LeaderboardItem key={student.rank} student={student} isCurrent={student.name === studentName} theme={theme} />)}
                <button className="w-full mt-3 sm:mt-4 text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center justify-center gap-2">
                  View full leaderboard <FaChevronRight size={12} />
                </button>
              </div>
            </div>
          </section>

          {/* --- Recent Results --- */}
          <section className={`${cardClass} rounded-lg p-4 sm:p-6`}>
            <div className="flex justify-between items-center mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold">Recent Results</h2>
              <button className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">View all results</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {recentResults.map(result => <ResultCard key={result.id} result={result} theme={theme} />)}
            </div>
          </section>

          {/* --- Quizzes Section (from API) --- */}
          <section className="mt-8">
            <h2 className="text-xl font-bold mb-4">Available Quizzes (Live)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loading ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : error ? (
                <div className="col-span-full rounded-3xl border border-red-200 bg-white/80 backdrop-blur p-4 text-red-700">{error}</div>
              ) : filteredQuizzes.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-slate-200 bg-white/80 backdrop-blur p-4 text-slate-700 text-center">No quizzes found.</div>
              ) : (
                filteredQuizzes.map((quiz) => (
                  <QuizCardAPI key={quiz.id} quiz={quiz} attempt={attemptsMap[quiz.id]} onAttempt={() => handleAttempt(quiz)} onViewResult={() => handleViewResult(quiz)} />
                ))
              )}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}

/* --- Dashboard Components --- */
function StudentStatCard({ title, value, change, icon, color, theme }) {
  return (
    <div className={`${theme === "dark" ? "bg-gray-700 border-gray-600" : "bg-white border-gray-200"} rounded-lg sm:rounded-xl shadow-sm border p-4 sm:p-6`}>
      <div className="flex justify-between">
        <div>
          <p className={theme === "dark" ? "text-gray-300 text-sm mb-1" : "text-gray-500 text-sm mb-1"}>{title}</p>
          <p className="text-2xl sm:text-3xl font-bold mb-2">{value}</p>
          <p className={theme === "dark" ? "text-gray-400 text-xs" : "text-gray-500 text-xs"}>{change}</p>
        </div>
        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full ${color} flex items-center justify-center`}>{icon}</div>
      </div>
    </div>
  );
}

function QuizCard({ quiz, theme }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-center p-3 sm:p-4 rounded-lg border ${theme === "dark" ? "border-gray-600 hover:border-indigo-400" : "border-gray-200 hover:border-indigo-300"} transition`}>
      <div>
        <h3 className="font-medium text-sm sm:text-base">{quiz.title}</h3>
        <div className="flex gap-2 sm:gap-4 mt-1">
          <span className={theme === "dark" ? "text-gray-300 text-xs" : "text-gray-500 text-xs"}>{quiz.subject}</span>
          <span className={theme === "dark" ? "text-gray-300 text-xs" : "text-gray-500 text-xs"}>{quiz.duration}</span>
        </div>
      </div>
      <div className="mt-2 sm:mt-0 flex items-center gap-2 sm:gap-4">
        <span className={`text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-full ${quiz.dueDate === "Tomorrow" ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}>{quiz.dueDate}</span>
        <button className={theme === "dark" ? "text-gray-400 hover:text-indigo-400" : "text-gray-400 hover:text-indigo-600"}><FaChevronRight size={12} /></button>
      </div>
    </div>
  );
}

function ResultCard({ result, theme }) {
  return (
    <div className={`p-3 sm:p-4 rounded-lg border ${theme === "dark" ? "border-gray-600 hover:border-green-400" : "border-gray-200 hover:border-green-300"} transition`}>
      <h4 className="font-medium text-sm sm:text-base">{result.title}</h4>
      <p className={theme === "dark" ? "text-gray-300 text-xs mt-1" : "text-gray-500 text-xs mt-1"}>{result.subject}</p>
      <p className="text-sm font-semibold mt-1">{result.score}%</p>
    </div>
  );
}

function LeaderboardItem({ student, isCurrent, theme }) {
  return (
    <div className={`flex justify-between items-center p-2 rounded ${isCurrent ? "bg-indigo-100 text-indigo-800 font-semibold" : theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
      <span>#{student.rank}</span>
      <span>{student.name}</span>
      <span>{student.score}</span>
    </div>
  );
}

/* --- Quiz API Card --- */
function QuizCardAPI({ quiz, attempt, onAttempt, onViewResult }) {
  const status = statusOf(quiz);
  const isCompleted = attempt?.finished === true;
  const scoreText = attempt?.score != null ? `${attempt.score}/100` : "Not graded";

  return (
    <div className="rounded-3xl border border-slate-200 bg-white/80 backdrop-blur p-6 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{quiz.quiz_title}</h3>
          <p className="text-sm text-slate-600">{quiz.subject?.name || "-"}</p>
        </div>
        <Badge status={isCompleted ? "past" : status} />
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Duration:</span>
          <span className="font-medium">{quiz.time_limit} minutes</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Passing Score:</span>
          <span className="font-medium">{quiz.passing_score}</span>
        </div>
        {isCompleted && (
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Your Score:</span>
            <span className="font-medium text-emerald-600">{scoreText}</span>
          </div>
        )}
      </div>

      <div className="space-y-2 text-xs text-slate-500 mb-4">
        <div>Starts: {fmt(quiz.start_time)}</div>
        <div>Ends: {fmt(quiz.end_time)}</div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onAttempt}
          disabled={status !== "ongoing" || isCompleted}
          className={`flex-1 py-2 rounded-xl font-medium transition ${
            status === "ongoing" && !isCompleted
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "bg-slate-100 text-slate-400 cursor-not-allowed"
          }`}
        >
          {isCompleted ? "Completed" : status === "ongoing" ? "Attempt Quiz" : status === "upcoming" ? "Not Started" : "Expired"}
        </button>

        {isCompleted && (
          <button
            onClick={onViewResult}
            className="flex-1 py-2 rounded-xl font-medium bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 transition"
          >
            See Result
          </button>
        )}
      </div>
    </div>
  );
}

function Badge({ status }) {
  const statusConfig = {
    ongoing: { label: "Active", color: "bg-green-100 text-green-800 border-green-200" },
    upcoming: { label: "Upcoming", color: "bg-blue-100 text-blue-800 border-blue-200" },
    past: { label: "Completed", color: "bg-gray-100 text-gray-800 border-gray-200" },
    unknown: { label: "Unknown", color: "bg-gray-100 text-gray-800 border-gray-200" },
  };
  const config = statusConfig[status] || statusConfig.unknown;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white/80 backdrop-blur p-6 shadow-sm">
      <div className="h-6 w-3/4 bg-slate-200/70 rounded animate-pulse mb-4" />
      <div className="h-4 w-1/2 bg-slate-200/70 rounded animate-pulse mb-6" />
      <div className="space-y-3 mb-4">
        <div className="h-4 bg-slate-200/70 rounded animate-pulse" />
        <div className="h-4 bg-slate-200/70 rounded animate-pulse" />
        <div className="h-4 bg-slate-200/70 rounded animate-pulse" />
      </div>
      <div className="h-8 bg-slate-200/70 rounded-xl animate-pulse" />
    </div>
  );
}
