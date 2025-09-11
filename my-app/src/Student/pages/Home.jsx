import React, { useState, useContext, useMemo, useEffect } from "react";
import {
  FaBookOpen,
  FaCheckCircle,
  FaChartLine,
  FaChevronRight,
} from "react-icons/fa";
import Sidebar from "../../Student/component/Sidebar";
import { ThemeContext } from "../context/ThemeContext";
import TopNav from "../component/TopNav";
import { AuthContext } from "../../context/Auth";

export default function StudentDashboard() {
  const { theme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);

  const [studentName, setStudentName] = useState(user?.name || "Student");

  // Sample data (can be fetched from API later)
  const [studentData, setStudentData] = useState({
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
  });

  const { activeQuizzes, completedQuizzes, averageScore, upcomingQuizzes, recentResults, leaderboard } = studentData;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 🟢 Greeting based on time
  const greeting = useMemo(() => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  }, []);

  const pageClass = theme === "dark" ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-800";
  const cardClass = theme === "dark" ? "bg-gray-700 border-gray-600" : "bg-white border-gray-200";

  return (
    <div className={`min-h-screen font-sans flex ${pageClass}`}>
      <Sidebar theme={theme} />

      <main className="flex-1 overflow-auto">
        <TopNav notifications={[]} theme={theme} />

        <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto">
          {/* Greeting Section */}
          <section className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-1">
              {greeting}, {studentName}!
            </h1>
            <p className={theme === "dark" ? "text-gray-300" : "text-gray-600"}>
              Ready for your next learning challenge?
            </p>
          </section>

          {/* Stats Section */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <StudentStatCard
              title="Active Quizzes"
              value={activeQuizzes}
              change="+1 new"
              icon={<FaBookOpen className="text-indigo-600" />}
              color="bg-indigo-100"
              theme={theme}
            />
            <StudentStatCard
              title="Completed"
              value={completedQuizzes}
              change="2 this week"
              icon={<FaCheckCircle className="text-green-600" />}
              color="bg-green-100"
              theme={theme}
            />
            <StudentStatCard
              title="Average Score"
              value={`${averageScore}%`}
              change="+2% from last month"
              icon={<FaChartLine className="text-blue-600" />}
              color="bg-blue-100"
              theme={theme}
            />
          </section>

          {/* Upcoming + Leaderboard */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className={`${cardClass} rounded-lg p-4 sm:p-6`}>
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold">Upcoming Quizzes</h2>
                <button className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                  View all
                </button>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {upcomingQuizzes.length === 0 ? (
                  <p className={theme === "dark" ? "text-gray-300" : "text-gray-500"}>
                    No upcoming quizzes.
                  </p>
                ) : (
                  upcomingQuizzes.map((quiz) => (
                    <QuizCard key={quiz.id} quiz={quiz} theme={theme} />
                  ))
                )}
              </div>
            </div>

            <div className={`${cardClass} rounded-lg p-4 sm:p-6`}>
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold">Leaderboard</h2>
                <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
                  You’re #{leaderboard.find((s) => s.name === studentName)?.rank || "-"}!
                </span>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {leaderboard.map((student) => (
                  <LeaderboardItem
                    key={student.rank}
                    student={student}
                    isCurrent={student.name === studentName}
                    theme={theme}
                  />
                ))}
                <button className="w-full mt-3 sm:mt-4 text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center justify-center gap-2">
                  View full leaderboard <FaChevronRight size={12} />
                </button>
              </div>
            </div>
          </section>

          {/* Recent Results */}
          <section className={`${cardClass} rounded-lg p-4 sm:p-6`}>
            <div className="flex justify-between items-center mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold">Recent Results</h2>
              <button className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                View all results
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {recentResults.map((result) => (
                <ResultCard key={result.id} result={result} theme={theme} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

/* ---------------- Components ---------------- */
function StudentStatCard({ title, value, change, icon, color, theme }) {
  return (
    <div className={`${theme === "dark" ? "bg-gray-700 border-gray-600" : "bg-white border-gray-200"} rounded-lg shadow-sm border p-4 sm:p-6`}>
      <div className="flex justify-between">
        <div>
          <p className={theme === "dark" ? "text-gray-300 text-sm mb-1" : "text-gray-500 text-sm mb-1"}>{title}</p>
          <p className="text-2xl sm:text-3xl font-bold mb-2">{value}</p>
          <p className={theme === "dark" ? "text-gray-400 text-xs" : "text-gray-500 text-xs"}>{change}</p>
        </div>
        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full ${color} flex items-center justify-center`}>
          {icon}
        </div>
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
        <span className={`text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-full ${quiz.dueDate === "Tomorrow" ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"}`}>
          {quiz.dueDate}
        </span>
        <button className={theme === "dark" ? "text-gray-400 hover:text-indigo-400" : "text-gray-400 hover:text-indigo-600"}>
          <FaChevronRight size={12} />
        </button>
      </div>
    </div>
  );
}

function LeaderboardItem({ student, isCurrent, theme }) {
  return (
    <div className={`flex items-center gap-3 sm:gap-4 p-2 sm:p-3 rounded-lg ${isCurrent ? "bg-indigo-50 border border-indigo-200" : theme === "dark" ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}>
      <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm ${student.rank === 1 ? "bg-yellow-100 text-yellow-800" : student.rank === 2 ? "bg-gray-200 text-gray-800" : "bg-amber-100 text-amber-800"}`}>
        {student.rank}
      </div>
      <div className="flex-1">
        <p className={`font-medium text-sm sm:text-base ${isCurrent ? "text-indigo-700" : theme === "dark" ? "text-gray-300" : ""}`}>
          {student.name}
        </p>
      </div>
      <div className="font-bold text-sm sm:text-base">{student.score}%</div>
    </div>
  );
}

function ResultCard({ result, theme }) {
  const scoreColor = result.score >= 90 ? "text-green-600" : result.score >= 75 ? "text-blue-600" : "text-orange-600";
  return (
    <div className={`border rounded-lg p-4 hover:shadow-md transition ${theme === "dark" ? "border-gray-600" : "border-gray-200"}`}>
      <div className="flex justify-between items-start mb-2 sm:mb-3">
        <h3 className="font-medium text-sm sm:text-base">{result.title}</h3>
        <span className={`text-base sm:text-lg font-bold ${scoreColor}`}>{result.score}%</span>
      </div>
      <p className={theme === "dark" ? "text-gray-300 text-xs sm:text-sm mb-3 sm:mb-4" : "text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4"}>{result.subject}</p>
      <div className="flex justify-between items-center">
        <span className={theme === "dark" ? "text-gray-400 text-xs" : "text-gray-500 text-xs"}>{result.date}</span>
        <button className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">View details</button>
      </div>
    </div>
  );
}
