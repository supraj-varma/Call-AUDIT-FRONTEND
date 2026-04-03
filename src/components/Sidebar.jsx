import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  MessageSquare,
  Users,
  LogOut,
  LayoutDashboard,
  UploadCloud,
  ChevronLeft,
  RefreshCw,
  Sun,
  Moon,
  UserPlus,
  X,
  Target,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { cn } from "./ui";

const SidebarItem = ({ icon: Icon, label, to, isCollapsed }) => (
  <NavLink
    to={to}
    end
    className={({ isActive }) =>
      cn(
        "w-full flex items-center rounded-xl transition-all duration-200 group relative overflow-hidden gap-3 px-3.5 py-2.5 border border-transparent",
        isActive
          ? "bg-[hsl(var(--sidebar-item-active))] border-[hsl(var(--sidebar-border))] shadow-sm"
          : "hover:bg-[hsl(var(--sidebar-item-hover))]",
        isCollapsed ? "justify-center px-0" : ""
      )
    }
  >
    {({ isActive }) => (
      <>
        {isActive && (
          <>
            <div className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r-full bg-gradient-to-b from-amber-500 to-amber-700"></div>
            {!isCollapsed && <div className="absolute inset-0 opacity-[0.05] bg-gradient-to-r from-amber-500 to-amber-700"></div>}
          </>
        )}
        <div
          className={cn(
            "relative z-10 shrink-0 transition-all duration-200",
            isActive ? "drop-shadow-sm" : ""
          )}
        >
          <Icon
            className={cn(
              "w-[18px] h-[18px] transition-all duration-200",
              isActive
                ? "text-[hsl(var(--primary))] drop-shadow-[0_0_8px_hsl(var(--primary))]"
                : "text-[hsl(var(--sidebar-text-muted))] group-hover:text-[hsl(var(--primary))]"
            )}
          />
        </div>
        {!isCollapsed && (
          <span
            className={cn(
              "whitespace-nowrap overflow-hidden relative z-10 text-[13px] tracking-wide transition-colors duration-200",
              isActive
                ? "text-[hsl(var(--foreground))] font-bold"
                : "font-medium text-[hsl(var(--sidebar-text))] group-hover:text-[hsl(var(--foreground))]"
            )}
          >
            {label}
          </span>
        )}
      </>
    )}
  </NavLink>
);

const SidebarGroup = ({ title, children, isCollapsed }) => (
  <div className="mt-2">
    <div className={cn("flex items-center gap-2 px-3 pt-3 pb-2", isCollapsed ? "justify-center px-0" : "")}>
      {!isCollapsed ? (
        <>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] select-none text-[hsl(var(--sidebar-text-muted))]">
            {title}
          </span>
          <div className="flex-1 h-px bg-gradient-to-r from-[hsl(var(--sidebar-border))] to-transparent"></div>
        </>
      ) : (
        <div className="w-8 h-px bg-gradient-to-r from-transparent via-[hsl(var(--sidebar-border))] to-transparent"></div>
      )}
    </div>
    <div className="space-y-0.5">{children}</div>
  </div>
);

const Sidebar = ({ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout, isAdmin } = useAuth();

  // On mobile, force expansion (showing labels) whenever it's open
  const showFullSidebar = !isCollapsed || isMobileOpen;

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 transform md:relative md:translate-x-0 md:z-20",
          // Mobile state
          isMobileOpen ? "translate-x-0 w-full sm:w-[280px]" : "-translate-x-full md:translate-x-0",
          // Desktop/Tablet widths - on mobile, width is handled above
          isCollapsed ? "md:w-[80px]" : "md:w-[270px]"
        )}
      >
        <div className="h-full border-r backdrop-blur-2xl flex flex-col shrink-0 relative overflow-visible transition-colors duration-300 bg-[hsl(var(--sidebar-bg))] border-[hsl(var(--sidebar-border))]">
          {/* Mobile Close Button */}
          <button
            onClick={() => setIsMobileOpen(false)}
            className="absolute top-4 right-4 z-50 w-8 h-8 rounded-lg md:hidden flex items-center justify-center transition-all duration-200 bg-[hsl(var(--sidebar-item-hover))] text-[hsl(var(--sidebar-text-muted))] hover:text-red-500"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute top-5 -right-3 z-40 w-6 h-6 rounded-full border hidden md:flex items-center justify-center transition-all duration-200 bg-[hsl(var(--sidebar-bg))] border-[hsl(var(--sidebar-border))] text-[hsl(var(--sidebar-text-muted))] hover:text-cyan-600 hover:border-cyan-500/40 hover:bg-[hsl(var(--sidebar-item-hover))] shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50"
            title="Toggle sidebar"
          >
            <ChevronLeft
              className={cn(
                "w-3.5 h-3.5 transition-transform duration-300",
                isCollapsed && "rotate-180"
              )}
            />
          </button>

          <div className="border-b transition-all duration-300 overflow-hidden border-[hsl(var(--sidebar-border))] p-5 min-h-[85px] flex items-center justify-center">
            <div className="flex justify-center">
              <div className={cn("flex flex-col items-center gap-1 transition-all duration-300")}>
                <img
                  alt="Logo"
                  className={cn(
                    "h-auto object-contain transition-all duration-300 hover:scale-105 drop-shadow-md",
                    !showFullSidebar ? "w-10" : "w-48"
                  )}
                  src={!showFullSidebar ? "/codegnan-logo-small.jpg" : "/codegnan-logo.png"}
                />
              </div>
            </div>
          </div>

        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden scrollbar-hidden px-3">
          <SidebarGroup title="Mission Control" isCollapsed={!showFullSidebar}>
            <SidebarItem to="/dashboard" label="Analytics" icon={LayoutDashboard} isCollapsed={!showFullSidebar} />
            <SidebarItem to="/records" label="Call Records" icon={MessageSquare} isCollapsed={!showFullSidebar} />
            <SidebarItem to="/" label="Deep Transcribe" icon={UploadCloud} isCollapsed={!showFullSidebar} />
          </SidebarGroup>

          {isAdmin && (
            <SidebarGroup title="Operations" isCollapsed={!showFullSidebar}>
              <SidebarItem to="/counselors" label="Counselors" icon={Users} isCollapsed={!showFullSidebar} />
              <SidebarItem to="/users" label="User Management" icon={UserPlus} isCollapsed={!showFullSidebar} />
              <SidebarItem to="/leaderboard" label="Leaderboard" icon={Target} isCollapsed={!showFullSidebar} />
            </SidebarGroup>
          )}
        </nav>

        <div className="border-t space-y-2 bg-[hsl(var(--sidebar-bg))] border-[hsl(var(--sidebar-border))] p-3">
          {showFullSidebar && (
            <div className="w-full flex items-center rounded-xl transition-all duration-200 gap-3 px-3 py-2">
              <button
                onClick={toggleTheme}
                className={cn(
                  "relative flex items-center rounded-full transition-all duration-300 cursor-pointer shrink-0 border w-12 h-[26px]",
                  !isDarkMode ? "bg-gradient-to-r from-amber-100 to-sky-100 border-amber-300/50 shadow-amber-500/10" : "bg-gradient-to-r from-slate-800 to-blue-900 border-indigo-500/30 shadow-indigo-500/10"
                )}
                aria-label="Toggle Theme"
              >
                <div className="absolute inset-0 flex items-center justify-between px-1.5">
                  <Sun className={cn("w-3 h-3 transition-opacity duration-300", !isDarkMode ? "opacity-0" : "opacity-30 text-indigo-400/50")} />
                  <Moon className={cn("w-3 h-3 transition-opacity duration-300", isDarkMode ? "opacity-0" : "opacity-30 text-indigo-400/50")} />
                </div>
                <div
                  className={cn(
                    "absolute rounded-full flex items-center justify-center shadow-lg w-[20px] h-[20px] top-[2px] transition-transform duration-300",
                    !isDarkMode
                      ? "bg-gradient-to-br from-amber-300 to-orange-400 shadow-amber-500/40 translate-x-[2px]"
                      : "bg-gradient-to-br from-indigo-400 to-purple-500 shadow-indigo-500/40 translate-x-[24px]"
                  )}
                >
                  {!isDarkMode ? <Sun className="w-2.5 h-2.5 text-white" /> : <Moon className="w-2.5 h-2.5 text-white" />}
                </div>
              </button>
              <span className="text-[12px] font-semibold tracking-wide text-[hsl(var(--sidebar-text))] select-none">
                {!isDarkMode ? "Light Mode" : "Dark Mode"}
              </span>
            </div>
          )}

          {showFullSidebar && (
            <div className="rounded-xl border bg-[hsl(var(--sidebar-item-active))] border-[hsl(var(--sidebar-border))] p-3">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-gradient-to-br from-cyan-500/30 via-blue-500/30 to-purple-500/30 flex items-center justify-center font-bold border shrink-0 shadow-lg shadow-cyan-500/10 text-[hsl(var(--foreground))] border-white/10 w-10 h-10 text-sm uppercase">
                  {user?.name?.charAt(0) || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold truncate tracking-wide text-[hsl(var(--foreground))]">
                      {user?.name || "Member"}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-600 border border-amber-500/30 font-bold uppercase tracking-widest">
                      {user?.role === "admin" ? "Admin" : "User"}
                    </span>
                  </div>
                  <span className="text-[11px] truncate block mt-0.5 tracking-wide text-[hsl(var(--sidebar-text-muted))]">
                    {user?.email || "user@codegnan.com"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {!showFullSidebar && (
            <div className="flex justify-center py-2">
                <div className="rounded-full bg-gradient-to-br from-cyan-500/30 via-blue-500/30 to-purple-500/30 flex items-center justify-center font-bold border shrink-0 shadow-lg shadow-cyan-500/10 text-[hsl(var(--foreground))] border-white/10 w-9 h-9 text-xs uppercase">
                  {user?.name?.charAt(0) || "U"}
                </div>
            </div>
          )}

          {showFullSidebar && (
             <div className="rounded-xl border bg-[hsl(var(--sidebar-item-active))] border-[hsl(var(--sidebar-border))] p-2.5">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                  <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 animate-ping opacity-50"></div>
                </div>
                <span className="text-[12px] font-semibold text-green-600 tracking-wide">
                  System Online
                </span>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            className={cn(
              "w-full flex items-center rounded-xl text-[12px] font-semibold transition-all duration-200 border border-transparent tracking-wide text-red-500 hover:text-red-600 hover:bg-red-500/10 hover:border-red-500/20 px-3 py-2.5",
              !showFullSidebar ? "justify-center" : "gap-2"
            )}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {showFullSidebar && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;
