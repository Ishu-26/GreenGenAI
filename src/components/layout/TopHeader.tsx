import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Moon, Sparkles, Sun } from "lucide-react";
import { useAppContext } from "../../context/AppContext";

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  "/": "Overview",
  "/applications": "AI Applications",
  "/claims-assistant": "AI Insurance Claims Assistant",
  "/usage": "Usage Monitoring",
  "/impact": "Environmental Impact Assessment",
  "/lifecycle": "AI Lifecycle Assessment",
  "/models": "Green AI Model Comparison",
  "/recommendations": "Green AI Recommendations",
  "/process-comparison": "AI vs Traditional Process Assessment",
  "/simulator": "Environmental Impact Simulator",
  "/reports": "Environmental Impact Reports",
  "/organizations": "Organization Management",
  "/users": "Team & User Management",
  "/data-sources": "Environmental Data Sources",
  "/settings": "Platform Settings",
};

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobileMenu }) => {
  const location = useLocation();
  const { activeOrganization, demoMode, theme, toggleTheme } = useAppContext();

  const currentSection =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith("/applications/")
      ? "Application Details"
      : "GreenGenAI");

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-emerald-200/80 dark:border-[#245B43] bg-white/80 dark:bg-[#0B4930]/90 backdrop-blur-sm px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-[#245B43] text-slate-700 dark:text-[#D1FAE5] hover:bg-slate-100 dark:hover:bg-[#0B4930]"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
          <span className="font-semibold text-[#052B1C] dark:text-white truncate">
            {currentSection}
          </span>
          <span className="hidden sm:inline text-slate-400 dark:text-[#A7C4B4]" aria-hidden="true">
            /
          </span>
          <span className="hidden sm:inline text-xs text-slate-500 dark:text-[#A7C4B4] truncate max-w-[260px]">
            {activeOrganization.name}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <span className="hidden md:inline-flex items-center text-xs font-medium text-slate-600 dark:text-[#D1FAE5] whitespace-nowrap shrink-0">
          {demoMode ? "Mode: Demo Dataset" : "Mode: Spring Boot API"}
        </span>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] text-xs font-medium text-slate-700 dark:text-[#D1FAE5] hover:bg-slate-100 dark:hover:bg-[#0B4930] transition-colors whitespace-nowrap shrink-0"
        >
          {theme === "dark" ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[#FDE047]" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#073824]" />
              <span className="hidden sm:inline">Pine Dark</span>
            </>
          )}
        </button>

        <Link
          to="/claims-assistant"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Try Claims AI Demo</span>
        </Link>
      </div>
    </header>
  );
};
