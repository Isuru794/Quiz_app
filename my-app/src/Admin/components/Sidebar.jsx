import React, { useContext, useState, useMemo } from "react";
import { FiBriefcase, FiBook, FiLayers, FiUsers, FiMenu, FiX, FiHome, FiLogOut } from "react-icons/fi";
import NavItem from "./NavItem";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/Auth";
import { ThemeContext } from "../../Student/context/ThemeContext";

export default function Sidebar({ adminName = "Admin User" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const initials = useMemo(() => {
    if (!adminName) return "A";
    return adminName
      .split(" ")
      .filter(Boolean)
      .map(n => n[0].toUpperCase())
      .slice(0, 2)
      .join("");
  }, [adminName]);

  const navItems = [
    { key: "dashboard", label: "Dashboard", to: "/admin", icon: <FiHome />, tone: "indigo" },
    { key: "students", label: "Student Management", to: "/createst", icon: <FiBook />, tone: "sky" },
    { key: "teachers", label: "Teacher Management", to: "/createte", icon: <FiUsers />, tone: "emerald" },
    { key: "faculty", label: "Faculty Management", to: "/createfu", icon: <FiBriefcase />, tone: "violet" },
    { key: "subjects", label: "Subject Management", to: "/createsu", icon: <FiLayers />, tone: "slate" },
    { key: "logout", label: "Logout", icon: <FiLogOut />, tone: "rose", onClick: async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem("authToken");
        if (token) await fetch("http://127.0.0.1:8000/api/logout", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }});
      } catch (err) {
        console.error(err);
      } finally {
        localStorage.removeItem("authToken");
        logout?.();
        navigate("/loginpage");
        setIsLoading(false);
        setMobileOpen(false);
      }
    }},
  ];

  const sidebarBg = theme === "dark" 
    ? "bg-gray-900 border-gray-700 text-white" 
    : "bg-white border-gray-200 text-gray-900";

  const Brand = (
    <div className="flex items-center gap-3">
      <div className="h-10 w-10 rounded-2xl bg-indigo-500 flex items-center justify-center text-white font-bold">
        JQ
      </div>
      {!collapsed && (
        <div>
          <h1 className="text-xl font-bold">JuizzQuiz</h1>
          <p className={`text-xs ${theme === "dark" ? "text-gray-300" : "text-gray-500"}`}>Admin Portal</p>
        </div>
      )}
    </div>
  );

  const UserCard = (
    <div className={`mt-auto pt-6 border-t ${theme === "dark" ? "border-gray-700" : "border-gray-200"} ${collapsed ? "px-0" : ""}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">{initials}</div>
        {!collapsed && (
          <div>
            <p className="font-medium truncate">{adminName}</p>
            <p className={`text-xs ${theme === "dark" ? "text-gray-300" : "text-gray-500"}`}>Administrator</p>
          </div>
        )}
      </div>
    </div>
  );

  // Desktop Sidebar
  const Desktop = (
    <aside className={`hidden md:flex flex-col ${collapsed ? "w-20" : "w-64"} ${sidebarBg} sticky top-0 h-screen p-4 transition-all duration-300`}>
      <div className="flex items-center justify-between mb-6">
        {Brand}
        <button className="hidden md:inline-flex p-2 rounded-xl hover:bg-gray-700 transition" onClick={() => setCollapsed(c => !c)}>
          <FiMenu />
        </button>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map(item => (
          <NavItem
            key={item.key}
            to={item.to}
            icon={item.icon}
            tone={item.tone}
            collapsed={collapsed}
            theme={theme}
            onClick={item.onClick ? item.onClick : () => setMobileOpen(false)}
          >
            {item.label}
          </NavItem>
        ))}
      </nav>

      {UserCard}
    </aside>
  );

  // Mobile Sidebar
  const MobileToggle = (
    <div className="md:hidden fixed top-4 right-4 z-50">
      <button onClick={() => setMobileOpen(true)} className="p-2 rounded-xl bg-indigo-600 text-white shadow-lg active:scale-95 transition" aria-label="Open menu">
        <FiMenu size={22} />
      </button>
    </div>
  );

  const Mobile = (
    <div className={`md:hidden ${mobileOpen ? "block" : "hidden"}`}>
      <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)} />
      <div className={`fixed left-0 top-0 bottom-0 z-50 w-4/5 max-w-sm ${sidebarBg} shadow-2xl p-5 flex flex-col transform transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between mb-6">
          {Brand}
          <button onClick={() => setMobileOpen(false)} className="p-2 rounded-xl hover:bg-gray-700 transition">
            <FiX size={22} />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map(item => (
            <NavItem key={item.key} to={item.to} icon={item.icon} tone={item.tone} theme={theme} onClick={item.onClick ? item.onClick : () => setMobileOpen(false)}>
              {item.label}
            </NavItem>
          ))}
        </nav>

        {UserCard}
      </div>
    </div>
  );

  return (
    <>
      {Desktop}
      {MobileToggle}
      {Mobile}
    </>
  );
}
