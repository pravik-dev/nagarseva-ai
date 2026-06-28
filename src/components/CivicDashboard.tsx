import React, { useState } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, Legend 
} from "recharts";
import { 
  Filter, Search, Clock, ArrowUpRight, AlertTriangle, 
  CheckCircle, Hammer, MapPin, Calendar, HelpCircle, User 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Report } from "../types";
import DashboardMap from "./DashboardMap";

interface CivicDashboardProps {
  reports: Report[];
  onStatusChanged: (id: string, newStatus: "Pending" | "In Progress" | "Resolved") => void;
}

export default function CivicDashboard({ reports, onStatusChanged }: CivicDashboardProps) {
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [filterSeverity, setFilterSeverity] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Prepare Chart Data
  // 1. Group by Category
  const categoriesList = ["Pothole", "Broken Streetlight", "Waterlogging", "Garbage", "Damaged Road", "Other"];
  const categoryChartData = categoriesList.map(cat => {
    return {
      name: cat,
      count: reports.filter(r => r.category === cat).length
    };
  });

  // 2. Group by Severity
  const severityLevels = ["Low", "Medium", "High", "Critical"];
  const severityChartData = severityLevels.map(sev => {
    return {
      name: sev,
      count: reports.filter(r => r.severity === sev).length
    };
  });

  // Color mapping for visuals
  const SEVERITY_COLORS: Record<string, string> = {
    Low: "#10b981", // Emerald
    Medium: "#f59e0b", // Amber
    High: "#ea580c", // Orange
    Critical: "#e11d48" // Rose
  };

  const CATEGORY_COLORS: Record<string, string> = {
    Pothole: "#6366f1", // Indigo
    "Broken Streetlight": "#eab308", // Yellow
    Waterlogging: "#3b82f6", // Blue
    Garbage: "#14b8a6", // Teal
    "Damaged Road": "#f43f5e", // Rose
    Other: "#64748b" // Slate
  };

  // Filter the reports
  const filteredReports = reports.filter(report => {
    const matchesCategory = filterCategory === "All" || report.category === filterCategory;
    const matchesSeverity = filterSeverity === "All" || report.severity === filterSeverity;
    const matchesStatus = filterStatus === "All" || report.status === filterStatus;
    const matchesSearch = searchTerm.trim() === "" || 
      report.citizenName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.summary.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSeverity && matchesStatus && matchesSearch;
  });

  // Handle status update
  const handleStatusChange = async (id: string, currentStatus: string) => {
    // Cycles Status: Pending -> In Progress -> Resolved -> Pending
    let nextStatus: "Pending" | "In Progress" | "Resolved" = "Pending";
    if (currentStatus === "Pending") nextStatus = "In Progress";
    else if (currentStatus === "In Progress") nextStatus = "Resolved";
    else if (currentStatus === "Resolved") nextStatus = "Pending";

    onStatusChanged(id, nextStatus);
  };

  return (
    <div id="civic-dashboard-root" className="space-y-8">
      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Breakdown Chart */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm lg:col-span-7">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-slate-800">
              Grievance Load by Municipal Category
            </h3>
            <p className="text-slate-500 text-xs">
              Live volume density monitoring across critical ward directories
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  allowDecimals={false}
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: "#f1f5f9" }}
                  contentStyle={{ 
                    backgroundColor: "#1e293b", 
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "11px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={38}>
                  {categoryChartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={CATEGORY_COLORS[entry.name as string] || "#6366f1"} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Density Chart */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm lg:col-span-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-slate-800">
              Priority Severity Spectrum
            </h3>
            <p className="text-slate-500 text-xs">
              Risk rating distribution representing civic life safety factors
            </p>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={severityChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: "#64748b", fontSize: 11, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  allowDecimals={false}
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: "#f1f5f9" }}
                  contentStyle={{ 
                    backgroundColor: "#1e293b", 
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "11px",
                    border: "none"
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={45}>
                  {severityChartData.map((entry, index) => (
                    <Cell 
                      key={`cell-sev-${index}`} 
                      fill={SEVERITY_COLORS[entry.name] || "#6366f1"} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Geospatial Analytics Layer */}
      <DashboardMap 
        reports={filteredReports} 
        onFocusReport={(report) => {
          const element = document.getElementById(report.id);
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center" });
            element.classList.add("ring-2", "ring-indigo-500", "ring-offset-2");
            setTimeout(() => {
              element.classList.remove("ring-2", "ring-indigo-500", "ring-offset-2");
            }, 3000);
          }
        }} 
      />

      {/* Reports Directory & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Controls Panel */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-800 flex items-center gap-2">
                Public Grievance Ledger
              </h3>
              <p className="text-slate-500 text-xs">
                Real-time citizen-submitted reports and resolution tracks
              </p>
            </div>
            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Search citizen, location, issue..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-colors"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Filtering Dropdowns */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold mr-1">
              <Filter className="w-3.5 h-3.5" /> Filters:
            </div>

            {/* Category Dropdown */}
            <div className="flex flex-col">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-white border border-slate-200 text-xs text-slate-700 px-3 py-1.5 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All Categories</option>
                {categoriesList.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Severity Dropdown */}
            <div className="flex flex-col">
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="bg-white border border-slate-200 text-xs text-slate-700 px-3 py-1.5 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All Severities</option>
                {severityLevels.map(sev => (
                  <option key={sev} value={sev}>{sev}</option>
                ))}
              </select>
            </div>

            {/* Status Dropdown */}
            <div className="flex flex-col">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-white border border-slate-200 text-xs text-slate-700 px-3 py-1.5 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            {/* Clear All Button */}
            {(filterCategory !== "All" || filterSeverity !== "All" || filterStatus !== "All" || searchTerm !== "") && (
              <button
                onClick={() => {
                  setFilterCategory("All");
                  setFilterSeverity("All");
                  setFilterStatus("All");
                  setSearchTerm("");
                }}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Ledger Entries List */}
        <div id="ledger-list-container" className="divide-y divide-slate-100">
          <AnimatePresence>
            {filteredReports.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="font-semibold text-slate-600">No matching reports found</p>
                <p className="text-xs max-w-xs mx-auto mt-1">
                  Try clearing your search query or setting the parameters to 'All'.
                </p>
              </div>
            ) : (
              filteredReports.map((report) => (
                <motion.div
                  key={report.id}
                  id={report.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-5 hover:bg-slate-50/50 transition-colors flex flex-col md:flex-row gap-5"
                >
                  {/* Photo Thumbnail / Mock Placeholder */}
                  <div className="w-full md:w-36 h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 relative shadow-inner group-hover:scale-[1.01] transition-transform duration-200">
                    {report.video ? (
                      <div className="relative w-full h-full">
                        <video
                          src={report.video}
                          className="w-full h-full object-cover"
                          muted
                          loop
                          playsInline
                          onMouseOver={(e) => {
                            const videoEl = e.currentTarget;
                            videoEl.play().catch(() => {});
                          }}
                          onMouseOut={(e) => {
                            const videoEl = e.currentTarget;
                            videoEl.pause();
                          }}
                        />
                        <span className="absolute top-1 right-1 bg-black/60 text-white text-[8px] font-extrabold px-1 rounded uppercase tracking-wider">
                          Video
                        </span>
                      </div>
                    ) : report.image ? (
                      <img
                        src={report.image}
                        alt={report.category}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      // Fallback visual depending on category
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          {report.category}
                        </span>
                        <MapPin className="w-4 h-4 text-slate-300" />
                      </div>
                    )}
                    {/* Floating Severity Tag */}
                    <span 
                      className="absolute bottom-1.5 left-1.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-sm text-white uppercase tracking-wider"
                      style={{ backgroundColor: SEVERITY_COLORS[report.severity] }}
                    >
                      {report.severity}
                    </span>
                  </div>

                  {/* Main text content */}
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Category */}
                      <span 
                        className="text-[10px] font-bold px-2 py-1 rounded-lg text-white font-display tracking-wide uppercase"
                        style={{ backgroundColor: CATEGORY_COLORS[report.category] || "#6366f1" }}
                      >
                        {report.category}
                      </span>

                      {/* Status Badges */}
                      <button
                        onClick={() => handleStatusChange(report.id, report.status)}
                        className={`text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer select-none transition-all hover:scale-105 shadow-sm ${
                          report.status === "Resolved" ? "bg-emerald-100 text-emerald-800 border border-emerald-200" :
                          report.status === "In Progress" ? "bg-amber-100 text-amber-800 border border-amber-200" :
                          "bg-rose-100 text-rose-800 border border-rose-200"
                        }`}
                        title="Click to simulate workflow status progression"
                      >
                        {report.status === "Resolved" && <CheckCircle className="w-3 h-3 text-emerald-600" />}
                        {report.status === "In Progress" && <Hammer className="w-3 h-3 text-amber-600 animate-pulse" />}
                        {report.status === "Pending" && <Clock className="w-3 h-3 text-rose-600" />}
                        {report.status}
                      </button>

                      {/* Submitter Info */}
                      <span className="text-xs text-slate-500 flex items-center gap-1 ml-auto">
                        <User className="w-3 h-3" /> Reported by <strong className="text-slate-700">{report.citizenName}</strong>
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                      {report.summary}
                    </p>

                    <p className="text-slate-500 text-[11px] leading-relaxed italic bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <strong className="text-indigo-900 not-italic font-bold">AI Suggested Action: </strong>
                      {report.suggestedAction}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[10px] font-mono text-slate-600 pt-1">
                      <span className="flex items-center gap-1 text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {report.location}
                      </span>
                      <span className="flex items-center gap-1 text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> Logged: {new Date(report.timestamp).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                      <span className="flex items-center gap-1 font-bold text-indigo-700">
                        Points Awarded: +{report.points} Seva
                      </span>
                      <span className="font-bold text-slate-600">
                        Resolution Target: {report.estimatedDays} days
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
