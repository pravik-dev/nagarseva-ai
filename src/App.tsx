import React, { useState, useEffect } from "react";
import { 
  Plus, ShieldAlert, Info, ChevronRight, AlertCircle, Sparkles, 
  MapPin, CheckCircle, Clock, ExternalLink, HelpCircle 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import StatsGrid from "./components/StatsGrid";
import ReportIssue from "./components/ReportIssue";
import CivicDashboard from "./components/CivicDashboard";
import Leaderboard from "./components/Leaderboard";
import { Report, LeaderboardEntry } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "report" | "dashboard" | "leaderboard">("home");
  const [reports, setReports] = useState<Report[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Fetch initial data
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const reportsRes = await fetch("/api/reports");
      if (!reportsRes.ok) throw new Error("Failed to load reports ledger.");
      const reportsData = await reportsRes.json();
      setReports(reportsData);

      const leaderboardRes = await fetch("/api/leaderboard");
      if (!leaderboardRes.ok) throw new Error("Failed to load leaderboard.");
      const leaderboardData = await leaderboardRes.json();
      setLeaderboard(leaderboardData);

      setGlobalError(null);
    } catch (err: any) {
      console.error(err);
      setGlobalError("Connectivity issue with NagarSeva local ward server. Reconnecting...");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update a report's status (Pending -> In Progress -> Resolved)
  const handleStatusChanged = async (id: string, newStatus: "Pending" | "In Progress" | "Resolved") => {
    try {
      const res = await fetch(`/api/reports/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) throw new Error("Failed to update status on server.");
      const updatedReport = await res.json();

      // Update local state
      setReports((prev) => prev.map((r) => (r.id === id ? updatedReport : r)));

      // Reload leaderboard to sync points
      const leaderboardRes = await fetch("/api/leaderboard");
      if (leaderboardRes.ok) {
        const leaderboardData = await leaderboardRes.json();
        setLeaderboard(leaderboardData);
      }
    } catch (error) {
      console.error(error);
      setGlobalError("Failed to synchronize status update. Please try again.");
    }
  };

  // Callback when a citizen files a new report
  const handleReportSubmitted = (newReport: Report) => {
    // Add to local reports state
    setReports((prev) => [newReport, ...prev]);
    // Refresh leaderboard
    fetchData();
    // Redirect to dashboard to view entry
    setTimeout(() => {
      setActiveTab("dashboard");
    }, 1500);
  };

  // Get active critical reports for the alert banner on Home
  const criticalReports = reports.filter(
    (r) => r.severity === "Critical" && r.status !== "Resolved"
  );

  return (
    <div id="nagar_seva_main" className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Top Banner Accent - Indian tricolor subtle aesthetic */}
      <div className="h-1.5 w-full flex">
        <div className="h-full w-1/3 bg-[#FF9933]" /> {/* Saffron */}
        <div className="h-full w-1/3 bg-white" />      {/* White */}
        <div className="h-full w-1/3 bg-[#138808]" /> {/* India Green */}
      </div>

      {/* Main Header / Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Branding Logo */}
            <div 
              onClick={() => setActiveTab("home")} 
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-sm shadow-indigo-600/30 group-hover:scale-105 transition-transform">
                <Sparkles className="w-6 h-6 fill-indigo-100" />
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5">
                  NagarSeva AI
                  <span className="text-[10px] font-mono font-extrabold bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    v1.0
                  </span>
                </h1>
                <p className="text-slate-500 font-medium text-xs font-display tracking-widest uppercase">
                  Report. Verify. Resolve.
                </p>
              </div>
            </div>

            {/* Desktop Tabs Switcher */}
            <nav className="hidden md:flex space-x-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/60">
              {[
                { id: "home", label: "Home Base" },
                { id: "report", label: "Report Issue" },
                { id: "dashboard", label: "Civic Dashboard" },
                { id: "leaderboard", label: "Citizen Board" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeTab === tab.id
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-slate-600 hover:text-indigo-600 hover:bg-white/40"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Action Header Button */}
            <button
              onClick={() => setActiveTab("report")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
            >
              <Plus className="w-4 h-4" /> File Grievance
            </button>
          </div>
        </div>
      </header>

      {/* Global Error Notice */}
      {globalError && (
        <div className="bg-amber-500 text-white text-xs text-center py-2 font-semibold px-4 flex items-center justify-center gap-2">
          <ShieldAlert className="w-4 h-4" />
          <span>{globalError}</span>
          <button onClick={fetchData} className="underline hover:text-slate-100 font-bold ml-1">
            Reconnect Now
          </button>
        </div>
      )}

      {/* Main Content Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-slate-500">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin mb-4" />
            <p className="font-display font-bold text-slate-700">Loading civic ledger database...</p>
            <p className="text-xs mt-1 text-slate-500">Retrieving real-time reports across municipal wards</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "home" && (
              <motion.div
                key="home-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {/* Hero Feature Showcase */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden border border-slate-800/50">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-1" />
                  <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FF9933]/5 rounded-full blur-2xl -z-1" />
                  
                  <div className="max-w-2xl relative z-10 space-y-4">
                    <span className="bg-indigo-500/20 text-indigo-300 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-widest font-mono inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 fill-indigo-400" /> Digital India Civic Tech
                    </span>
                    <h2 className="font-display text-3xl md:text-5xl font-black tracking-tight leading-tight">
                      Empowering Communities. <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">
                        Bridging Ward Dispatches.
                      </span>
                    </h2>
                    <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                      NagarSeva AI utilizes state-of-the-art Gemini AI model vision analysis to instantly categorize citizen-reported street complaints, assess emergency priority levels, and draft detailed action plans for municipal engineers.
                    </p>
                    <div className="pt-4 flex flex-wrap gap-4">
                      <button
                        onClick={() => setActiveTab("report")}
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-display font-extrabold text-sm px-6 py-3 rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center gap-1.5 active:scale-95"
                      >
                        File Your First Report <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setActiveTab("dashboard")}
                        className="bg-white/10 hover:bg-white/15 border border-white/10 text-white font-display font-bold text-sm px-5 py-3 rounded-xl transition-all"
                      >
                        Explore Public Ledger
                      </button>
                    </div>
                  </div>
                </div>

                {/* Primary Stats Grid */}
                <StatsGrid reports={reports} />

                {/* Grid layout for "Recent Critical Alerts" & "How it works" */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* How it Works Walkthrough */}
                  <div className="lg:col-span-7 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-5">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-800">
                        Unified Civic Workflow
                      </h3>
                      <p className="text-slate-500 text-xs">
                        From snap report uploads to localized resolution delivery
                      </p>
                    </div>

                    <div className="space-y-4">
                      {[
                        {
                          step: "01",
                          title: "Snap & Geotag",
                          desc: "Take a raw photo of the municipal issue (pothole, waterlogging, or trash) and detect your current neighborhood coordinates instantly.",
                          color: "bg-indigo-50 border-indigo-100 text-indigo-700"
                        },
                        {
                          step: "02",
                          title: "Gemini AI Vision Analysis",
                          desc: "The server initiates a custom structured prompt payload. The model identifies hazards, determines severity, and drafts the repair action draft.",
                          color: "bg-amber-50 border-amber-100 text-amber-700"
                        },
                        {
                          step: "03",
                          title: "Ward Priority Dispatch",
                          desc: "Public listings allow local ward representatives or engineers to verify details, update workflows, and award Seva points back to contributors.",
                          color: "bg-emerald-50 border-emerald-100 text-emerald-700"
                        }
                      ].map((item) => (
                        <div key={item.step} className="flex gap-4 p-4 rounded-xl border border-slate-100">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-mono font-bold shrink-0 text-sm border ${item.color}`}>
                            {item.step}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-800">{item.title}</h4>
                            <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Active Ward Alerts (Recent Critical reports) */}
                  <div className="lg:col-span-5 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
                        <div>
                          <h3 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2">
                            Critical Alerts
                          </h3>
                          <p className="text-slate-500 text-xs">
                            Ward priorities demanding immediate civic action
                          </p>
                        </div>
                        <span className="bg-red-100 text-red-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                          P1 Priority
                        </span>
                      </div>

                      {criticalReports.length === 0 ? (
                        <div className="py-12 text-center text-slate-400">
                          <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2.5" />
                          <p className="font-semibold text-xs text-slate-600">Zero Critical Incidents Pending</p>
                          <p className="text-[10px] max-w-xs mx-auto mt-0.5">
                            All severe hazards have been successfully dispatched or resolved by ward engineers.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                          {criticalReports.map((report) => (
                            <div 
                              key={report.id} 
                              className="p-3 border border-red-100 bg-red-50/30 hover:bg-red-50/50 rounded-xl transition-all space-y-1.5"
                            >
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] bg-red-100 text-red-800 font-bold px-1.5 py-0.5 rounded uppercase font-display">
                                  {report.category}
                                </span>
                                <span className="text-[9px] font-mono font-medium text-slate-500 flex items-center gap-0.5">
                                  <Clock className="w-3 h-3" /> {new Date(report.timestamp).toLocaleDateString("en-IN")}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-slate-800 line-clamp-2">
                                {report.summary}
                              </p>
                              <p className="text-[10px] font-mono text-slate-500 flex items-center gap-0.5 line-clamp-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {report.location}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setActiveTab("dashboard")}
                      className="w-full mt-5 bg-slate-950 hover:bg-slate-900 text-white font-display font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                    >
                      Audit Full Public Ledger <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "report" && (
              <motion.div
                key="report-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <ReportIssue onReportSubmitted={handleReportSubmitted} />
              </motion.div>
            )}

            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <CivicDashboard reports={reports} onStatusChanged={handleStatusChanged} />
              </motion.div>
            )}

            {activeTab === "leaderboard" && (
              <motion.div
                key="leaderboard-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Leaderboard entries={leaderboard} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Footer Section */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:flex md:justify-between md:items-center">
          <div className="mb-4 md:mb-0">
            <h5 className="font-display text-sm font-bold text-slate-200">
              NagarSeva AI — Swachh Bharat Platform
            </h5>
            <p className="text-xs text-slate-500 mt-1">
              Automated image triage and municipal dispatch workflow, powered by Gemini-3.5-flash.
            </p>
          </div>
          <div className="flex justify-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1 text-slate-500">
              Local Time: 2026-06-27 | Patna, Bihar, IN
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
