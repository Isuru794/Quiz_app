import React from "react";
import { FaBell, FaSearch, FaEllipsisV } from "react-icons/fa";

export default function TopNav({ notifications = [], theme = "light" }) {
  // Classes based on theme
  const headerClass = theme === "dark"
    ? "bg-gray-900 text-white border-gray-700"
    : "bg-white text-gray-800 border-gray-200";

  const inputClass = theme === "dark"
    ? "w-full pl-10 pr-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    : "w-full pl-10 pr-4 py-2 rounded-lg bg-gray-100 text-gray-800 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white";

  const buttonHoverClass = theme === "dark"
    ? "hover:bg-gray-800"
    : "hover:bg-gray-100";

  const iconColor = theme === "dark" ? "text-gray-300" : "text-gray-600";

  return (
    <header className={`${headerClass} border-b p-4 sticky top-0 z-10`}>
      <div className="flex justify-between items-center">
        {/* Search */}
        <div className="relative w-full max-w-md">
          <FaSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${iconColor}`} />
          <input
            type="text"
            placeholder="Search quizzes, students..."
            className={inputClass}
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-4 ml-6">
          <button className={`relative p-2 rounded-full ${buttonHoverClass}`}>
            <FaBell className={iconColor} />
            {notifications.length > 0 && (
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>
          <button className={`p-2 rounded-full ${buttonHoverClass}`}>
            <FaEllipsisV className={iconColor} />
          </button>
        </div>
      </div>
    </header>
  );
}
