import React, { useState } from "react";
import Sidebar from "./Sidebar";
import {
  Search,
  RotateCcw,
  CloudDownload,
  UserCircle,
  BellRing,
  Sparkles,
  Menu,
  X
} from "lucide-react";
import { cn } from "./ui";

const Layout = ({ childrenBySection, title = "SYSTEM PULSE", subtitle = "OPERATIONAL AUDIT PROTOCOL V2.0" }) => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [isCollapsed, setIsCollapsed] = useState(window.innerWidth < 1024);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  React.useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      
      // Default behaviors on resize
      if (width >= 1024) {
        // We leave isCollapsed as it was or expand it
        // User: laptop/desktop default expanded.
        // We don't want to force it every time they resize a bit, 
        // but maybe on initial load/large jumps.
      } else if (width >= 768) {
        // Tablet: default collapsed
        setIsCollapsed(true);
      } else {
        // Mobile: hidden by default
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // Run on mount
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isTabletExpanded = windowWidth < 1024 && windowWidth >= 768 && !isCollapsed;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground selection:bg-cyan-500/30 transition-colors duration-300">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>
      </div>

      <Sidebar 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed} 
        isMobileOpen={isMobileOpen} 
        setIsMobileOpen={setIsMobileOpen} 
      />

      <main className={cn(
        "relative z-10 flex-1 h-full min-w-0 flex flex-col bg-background dark:bg-transparent transition-all duration-300",
        isTabletExpanded ? "opacity-0 invisible md:max-lg:fixed" : "opacity-100 visible"
      )}>
        {/* Mobile/Tablet Header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b bg-[hsl(var(--sidebar-bg))] border-[hsl(var(--sidebar-border))] shrink-0 z-30">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="p-2 rounded-lg hover:bg-[hsl(var(--sidebar-item-hover))] text-[hsl(var(--sidebar-text))]"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <img
            alt="Logo"
            className="h-8 object-contain"
            src="/codegnan-logo-small.jpg"
          />
          
          <div className="w-10" />
        </header>

        <div className="flex-1 w-full h-full min-h-0 flex flex-col bg-background">
          <div className="flex-1 w-full overflow-y-auto custom-scrollbar">
            <div className="p-4 sm:p-6 lg:p-8 flex flex-col relative min-h-full">
              {childrenBySection}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
