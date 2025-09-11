// Teacher/pages/Home.jsx
import React, { useEffect, useState, useContext, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import StatCard from "../components/StatCard";
import ActionButton from "../components/ActionButton";
import PerformanceMetric from "../components/PerformanceMetric";
import QuizCard from "../components/QuizCard";
import NotificationItem from "../components/NotificationItem";
import { apiurl, token as tokenFromLS } from "../../Admin/common/Http";
import { AuthContext } from "../../context/Auth";
import { ThemeContext } from "../../Student/context/ThemeContext";

/* ---------------- Helpers ---------------- */
const normalizeBase = (base) =>
  typeof base === "string" ? base.replace(/\/+$/, "") + "/" : "/";
const API_ROOT = normalizeBase(apiurl);

const resolveToken = () => {
  try {
    const t = typeof tokenFromLS === "function" ? tokenFromLS() : tokenFromLS;
    if (typeof t === "string") return t;
    if (t && typeof t === "object" && typeof t.token === "string") return t.token;
  } catch (error) {
    console.error("Error resolving token:", error);
  }
  try {
    const ls = localStorage.getItem("authToken");
    return typeof ls === "string" ? ls : "";
  } catch (error) {
    console.error("Error accessing localStorage:", error);
    return "";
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
  try {
    const res = await fetch(url, { ...opts, headers: makeHeaders() });
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText || `HTTP ${res.status}`);
    }
    return res.status === 204 ? null : res.json();
  } catch (error) {
    console.error(`API call failed for ${url}:`, error);
    throw error;
  }
};

const parseDate = (v) => (v ? new Date(v) : null);
const statusOf = (q, now = new Date()) => {
  const s = parseDate(q?.start_time || q?.start_at);
  const e = parseDate(q?.end_time || q?.end_at);
  if (s && now < s) return "upcoming";
  if (s && e && now >= s && now <= e) return "ongoing";
  if (e && now > e) return "past";
  return "unknown";
};

/* ---------------- Main Component ---------------- */
export default function TeacherHome() {
  const { user, login } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  const [teacherName, setTeacherName] = useState(user?.name || "Teacher");
  const [quizzes, setQuizzes] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [totalStudents, setTotalStudents] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  const initials = useMemo(() => {
    const parts = (teacherName || "").split(" ").filter(Boolean);
    return parts.length ? parts.map((p) => p[0]?.toUpperCase()).slice(0, 2).join("") : "T";
  }, [teacherName]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  }, []);

  const totalQuizzes = useMemo(() => quizzes.length, [quizzes]);
  const upcomingQuizzes = useMemo(() => quizzes.filter((q) => statusOf(q) === "upcoming").length, [quizzes]);

  const performanceStats = useMemo(() => {
    const avgScores = quizzes.map((q) => Number(q.average_score)).filter(Number.isFinite);
    const completionRates = quizzes.map((q) => Number(q.completion_rate)).filter(Number.isFinite);
    const averageScore = avgScores.length ? Math.round(avgScores.reduce((a, b) => a + b, 0) / avgScores.length) : 0;
    const completionRate = completionRates.length ? Math.round(completionRates.reduce((a, b) => a + b, 0) / completionRates.length) : 0;
    const topQuiz = [...quizzes].filter((q) => Number.isFinite(Number(q.average_score))).sort((a, b) => Number(b.average_score) - Number(a.average_score))[0] || null;
    return {
      averageScore,
      completionRate,
      topPerformingQuiz: topQuiz?.name || topQuiz?.quiz_title || topQuiz?.title || "N/A",
    };
  }, [quizzes]);

  const recentQuizzes = useMemo(() => {
    const sorted = [...quizzes].sort((a, b) => {
      const A = parseDate(a.created_at || a.createdAt || a.start_time || a.start_at)?.getTime() || 0;
      const B = parseDate(b.created_at || b.createdAt || b.start_time || b.start_at)?.getTime() || 0;
      return B - A;
    });
    return sorted.slice(0, 5);
  }, [quizzes]);

  /* ---------------- Effects ---------------- */
  useEffect(() => {
    const loadTeacherInfo = async () => {
      try {
        const userInfoStr = localStorage.getItem("userInfo");
        if (userInfoStr) {
          const userInfo = JSON.parse(userInfoStr);
          const nameLS = userInfo?.name || userInfo?.user?.name || [userInfo?.first_name, userInfo?.last_name].filter(Boolean).join(" ");
          if (nameLS?.trim()) {
            setTeacherName(nameLS.trim());
            return;
          }
        }
      } catch {}
      try {
        const tk = resolveToken();
        if (!tk) return;
        const data = await fetchJSON(`${API_ROOT}checkauth`);
        const nameFromApi = data?.teacher?.name || data?.data?.name || data?.user?.name || data?.name || null;
        if (nameFromApi) {
          setTeacherName(nameFromApi);
          const updatedUser = { ...(user || {}), name: nameFromApi };
          login(updatedUser);
          localStorage.setItem("userInfo", JSON.stringify(updatedUser));
        }
      } catch (error) {
        console.error("Error loading teacher info:", error);
      }
    };
    loadTeacherInfo();
  }, []);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoadingQuizzes(true);
      try {
        const token = resolveToken();
        if (!token) return;
        const data = await fetchJSON(`${API_ROOT}quizzes`);
        if (!mounted) return;
        const list = Array.isArray(data) ? data : data?.data || [];
        setQuizzes(list);
      } catch (err) {
        console.error("Error fetching quizzes:", err);
      } finally {
        if (mounted) setLoadingQuizzes(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoadingNotifications(true);
      try {
        const mockNotifications = [
          { id: 1, message: "Quiz 'Math Test' has been graded", time: "2 hours ago" },
          { id: 2, message: "New student registered for your class", time: "1 day ago" },
          { id: 3, message: "Reminder: Physics quiz starts tomorrow", time: "2 days ago" },
        ];
        if (mounted) setNotifications(mockNotifications);
      } catch (err) {
        console.error("Error fetching notifications:", err);
      } finally {
        if (mounted) setLoadingNotifications(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    setTotalStudents(42); // placeholder
  }, []);

  /* ---------------- Theme Classes ---------------- */
  const pageClass = theme === "dark" ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-800";
  const cardClass = theme === "dark" ? "bg-gray-700 border-gray-600" : "bg-white border-gray-200";
  const headingClass = theme === "dark" ? "text-gray-100" : "text-gray-900";
  const textClass = theme === "dark" ? "text-gray-200" : "text-gray-800";

  return (
    <div className={`min-h-screen flex font-sans ${pageClass}`}>
      <Sidebar teacherName={teacherName} initials={initials} theme={theme} />
      <main className="flex-1 overflow-auto">
        <TopNav notifications={notifications} theme={theme} />
        <div className="p-6 md:p-8 max-w-7xl mx-auto">
          <section className="mb-8">
            <h1 className={`text-3xl md:text-4xl font-extrabold tracking-tight ${headingClass}`}>
              {greeting}, {teacherName}
            </h1>
            <p className={`${textClass} mt-1`}>
              Here's what's happening with your quizzes today.
            </p>
          </section>

          {/* Dashboard Stats */}
         <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
  <div className={`${cardClass} rounded-3xl p-6 shadow-sm`}>
    <h3 className="text-lg font-semibold mb-2">Total Quizzes</h3>
    <p className="text-2xl font-bold">{loadingQuizzes ? "-" : totalQuizzes}</p>
  </div>

  <div className={`${cardClass} rounded-3xl p-6 shadow-sm`}>
    <h3 className="text-lg font-semibold mb-2">Active Students</h3>
    <p className="text-2xl font-bold">{loadingQuizzes ? "-" : totalStudents}</p>
  </div>

  <div className={`${cardClass} rounded-3xl p-6 shadow-sm`}>
    <h3 className="text-lg font-semibold mb-2">Upcoming Quizzes</h3>
    <p className="text-2xl font-bold">{loadingQuizzes ? "-" : upcomingQuizzes}</p>
  </div>
</section>


          {/* Quick Actions & Performance */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className={`lg:col-span-2 ${cardClass} rounded-3xl p-6 shadow-sm border`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className={`text-xl font-semibold ${headingClass}`}>Quick Actions</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ActionButton type="createQuiz" theme={theme} />
                <ActionButton type="viewAnalytics" theme={theme} />
                <ActionButton type="manageStudents" theme={theme} />
                <ActionButton type="gradeSubmissions" theme={theme} />
              </div>
            </div>

            <div className={`${cardClass} rounded-3xl p-6 shadow-sm border`}>
              <h2 className={`text-xl font-semibold mb-6 ${headingClass}`}>Class Performance</h2>
              {loadingQuizzes ? (
                <div className="space-y-6">
                  <div className="animate-pulse h-4 bg-gray-600 rounded w-3/4" />
                  <div className="animate-pulse h-4 bg-gray-600 rounded w-1/2" />
                  <div className={`pt-4 border-t ${theme === "dark" ? "border-gray-600" : "border-gray-300"}`}>
                    <div className="animate-pulse h-4 bg-gray-600 rounded w-2/3 mb-2" />
                    <div className="animate-pulse h-4 bg-gray-600 rounded w-1/2" />
                  </div>
                </div>
              ) : (
                <>
                  <PerformanceMetric label="Average Score" value={`${performanceStats.averageScore}%`} progress={performanceStats.averageScore} color="bg-indigo-600" theme={theme} />
                  <PerformanceMetric label="Completion Rate" value={`${performanceStats.completionRate}%`} progress={performanceStats.completionRate} color="bg-emerald-600" theme={theme} />
                  <div className={`pt-4 border-t ${theme === "dark" ? "border-gray-600" : "border-gray-300"}`}>
                    <p className="text-sm text-gray-400 mb-1">Top Performing Quiz</p>
                    <p className="font-medium">{performanceStats.topPerformingQuiz}</p>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Recent Quizzes & Notifications */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className={`lg:col-span-2 ${cardClass} rounded-3xl p-6 shadow-sm border`}>
              <h2 className={`text-xl font-semibold mb-6 ${headingClass}`}>Recent Quizzes</h2>
              {loadingQuizzes
                ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="animate-pulse h-12 bg-gray-600 rounded mb-4" />)
                : recentQuizzes.length > 0
                ? recentQuizzes.map((quiz, idx) => <QuizCard key={quiz.id || idx} quiz={quiz} theme={theme} />)
                : <p className="text-sm text-gray-400">No quizzes found.</p>
              }
            </div>

            <div className={`${cardClass} rounded-3xl p-6 shadow-sm border`}>
              <h2 className={`text-xl font-semibold mb-6 ${headingClass}`}>Notifications</h2>
              {loadingNotifications
                ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="animate-pulse h-12 bg-gray-600 rounded mb-4" />)
                : notifications.length > 0
                ? notifications.map((n) => <NotificationItem key={n.id} notification={n} theme={theme} />)
                : <p className="text-sm text-gray-400">You're all caught up.</p>
              }
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
