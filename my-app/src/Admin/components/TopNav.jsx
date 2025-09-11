import React, { useContext } from "react";
import { FaSearch, FaBell, FaEllipsisV } from "react-icons/fa";
import { Sun, Moon } from "lucide-react";
import { ThemeContext } from "../../Student/context/ThemeContext"; // ✅ adjust if needed

export default function TopBar({ notifications = [] }) {
  const { theme, setTheme } = useContext(ThemeContext);

  return (
    <header
      className={`${
        theme === "dark"
          ? "bg-gray-900 border-gray-700"
          : "bg-white border-gray-200"
      } border-b p-4 sticky top-0 z-10`}
    >
      <div className="flex justify-between items-center">
        {/* 🔍 Search Bar */}
        <div className="relative w-full max-w-md">
          <FaSearch
            className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
              theme === "dark" ? "text-gray-400" : "text-gray-500"
            }`}
          />
          <input
            type="text"
            placeholder="Search users, quizzes, settings..."
            className={`w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 ${
              theme === "dark"
                ? "bg-gray-800 text-white focus:ring-indigo-400"
                : "bg-gray-100 focus:ring-indigo-500 focus:bg-white"
            }`}
          />
        </div>

        {/* 🔔 Buttons */}
        <div className="flex items-center gap-4 ml-6">
          {/* 🌙 Theme Switch */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5 text-yellow-400" />
            ) : (
              <Moon className="h-5 w-5 text-gray-600" />
            )}
          </button>

          {/* 🔔 Notification */}
          <button className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
            <FaBell className={theme === "dark" ? "text-gray-300" : "text-gray-600"} />
            {notifications.length > 0 && (
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>

          {/* ⋮ More Options */}
          <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
            <FaEllipsisV className={theme === "dark" ? "text-gray-300" : "text-gray-600"} />
          </button>
        </div>
      </div>
    </header>
  );
}
