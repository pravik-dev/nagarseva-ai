import React from "react";
import { AlertCircle, CheckCircle2, FileText, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";
import { Report } from "../types";

interface StatsGridProps {
  reports: Report[];
}

export default function StatsGrid({ reports }: StatsGridProps) {
  const total = reports.length;
  const critical = reports.filter((r) => r.severity === "Critical" && r.status !== "Resolved").length;
  const resolved = reports.filter((r) => r.status === "Resolved").length;
  const inProgress = reports.filter((r) => r.status === "In Progress").length;

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const cards = [
    {
      id: "stat-total",
      title: "Total Reports",
      value: total,
      description: "Submissions from Indian citizens",
      icon: FileText,
      color: "from-blue-50 to-indigo-50 text-indigo-600 border-indigo-100",
      accent: "bg-indigo-600",
    },
    {
      id: "stat-critical",
      title: "Active Critical Issues",
      value: critical,
      description: "Require immediate intervention",
      icon: AlertCircle,
      color: "from-red-50 to-rose-50 text-rose-600 border-rose-100",
      accent: "bg-rose-600",
    },
    {
      id: "stat-resolved",
      title: "Resolved Issues",
      value: resolved,
      description: "Actioned by municipal ward",
      icon: CheckCircle2,
      color: "from-emerald-50 to-teal-50 text-emerald-600 border-emerald-100",
      accent: "bg-emerald-600",
    },
    {
      id: "stat-rate",
      title: "Resolution Rate",
      value: `${resolutionRate}%`,
      description: `${inProgress} currently in progress`,
      icon: TrendingUp,
      color: "from-amber-50 to-orange-50 text-amber-700 border-amber-100",
      accent: "bg-amber-600",
    },
  ];

  return (
    <div id="stats-grid-container" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            id={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.08 }}
            className={`relative overflow-hidden bg-gradient-to-br ${card.color} border p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow`}
          >
            {/* Ambient Accent Line */}
            <div className={`absolute top-0 left-0 w-full h-1 ${card.accent}`} />
            
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
                  {card.title}
                </p>
                <h3 className="font-display text-4xl font-bold tracking-tight text-slate-800">
                  {card.value}
                </h3>
              </div>
              <div className="p-2.5 rounded-xl bg-white shadow-sm border border-slate-100/50">
                <Icon className="w-5 h-5" />
              </div>
            </div>
            
            <p className="text-slate-600 text-xs mt-3 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block" />
              {card.description}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
