import React from "react";
import { Trophy, Medal, Award, Flame, Star, ShieldCheck, Heart } from "lucide-react";
import { motion } from "motion/react";
import { LeaderboardEntry } from "../types";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export default function Leaderboard({ entries }: LeaderboardProps) {
  // Top 3 positions
  const topThree = entries.slice(0, 3);
  const restEntries = entries.slice(3);

  // Get rank icon for styling
  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center border-2 border-amber-400 text-amber-700 animate-bounce">
            <Trophy className="w-5 h-5 fill-amber-300" />
          </div>
        );
      case 2:
        return (
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border-2 border-slate-300 text-slate-700">
            <Medal className="w-5 h-5 fill-slate-200" />
          </div>
        );
      case 3:
        return (
          <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center border-2 border-orange-300 text-orange-700">
            <Award className="w-5 h-5 fill-orange-200" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center border border-slate-200 text-xs font-bold text-slate-600">
            {rank}
          </div>
        );
    }
  };

  return (
    <div id="leaderboard-root" className="max-w-3xl mx-auto space-y-8">
      {/* Introduction Header */}
      <div className="text-center">
        <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wider font-display inline-flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-emerald-200 text-emerald-800" /> Community Champions
        </span>
        <h2 className="font-display text-3xl font-extrabold text-slate-800 mt-2">
          Citizen Leaderboard
        </h2>
        <p className="text-slate-600 max-w-md mx-auto mt-1 text-sm">
          Recognizing the dedicated neighbors reporting hyperlocal grievances. Every verified report awards 10 points towards improving our civic wards!
        </p>
      </div>

      {/* Podium for top 3 */}
      {entries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {/* Rank 2 Podium */}
          {topThree[1] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 text-center shadow-sm relative flex flex-col justify-between md:order-1 md:mt-8"
            >
              <div className="absolute top-4 right-4 text-xs font-mono font-bold text-slate-400">
                #2 Rank
              </div>
              <div className="flex flex-col items-center">
                <div className="mb-4">{getRankBadge(2)}</div>
                <h3 className="font-display font-bold text-slate-800 leading-snug">
                  {topThree[1].citizenName}
                </h3>
                <span className="text-[10px] bg-slate-50 border border-slate-100 text-slate-600 px-2 py-0.5 rounded-full mt-1.5 font-semibold">
                  {topThree[1].reportsSubmitted} Reports submitted
                </span>
              </div>
              <div className="mt-5 bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200/50 py-2.5 rounded-2xl">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Seva Score
                </p>
                <h4 className="text-2xl font-display font-extrabold text-slate-800">
                  {topThree[1].points} <span className="text-xs text-slate-500 font-bold">pts</span>
                </h4>
              </div>
            </motion.div>
          )}

          {/* Rank 1 Podium */}
          {topThree[0] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white border-2 border-amber-300 rounded-3xl p-8 text-center shadow-md relative flex flex-col justify-between md:order-2 scale-105 z-10"
            >
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-400 text-white text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1 shadow-sm">
                <Flame className="w-3.5 h-3.5 fill-white text-amber-500" /> Ward Hero
              </div>
              <div className="absolute top-4 right-4 text-xs font-mono font-bold text-amber-600">
                #1 Rank
              </div>
              <div className="flex flex-col items-center mt-2">
                <div className="mb-4">{getRankBadge(1)}</div>
                <h3 className="font-display font-bold text-slate-800 text-lg leading-snug">
                  {topThree[0].citizenName}
                </h3>
                <span className="text-[10px] bg-amber-50 border border-amber-100 text-amber-700 px-2 py-0.5 rounded-full mt-1.5 font-semibold">
                  {topThree[0].reportsSubmitted} Reports submitted
                </span>
              </div>
              <div className="mt-6 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 py-3 rounded-2xl">
                <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                  Seva Score
                </p>
                <h4 className="text-3xl font-display font-black text-amber-900">
                  {topThree[0].points} <span className="text-xs text-amber-700 font-bold">pts</span>
                </h4>
              </div>
            </motion.div>
          )}

          {/* Rank 3 Podium */}
          {topThree[2] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 text-center shadow-sm relative flex flex-col justify-between md:order-3 md:mt-8"
            >
              <div className="absolute top-4 right-4 text-xs font-mono font-bold text-slate-400">
                #3 Rank
              </div>
              <div className="flex flex-col items-center">
                <div className="mb-4">{getRankBadge(3)}</div>
                <h3 className="font-display font-bold text-slate-800 leading-snug">
                  {topThree[2].citizenName}
                </h3>
                <span className="text-[10px] bg-slate-50 border border-slate-100 text-slate-600 px-2 py-0.5 rounded-full mt-1.5 font-semibold">
                  {topThree[2].reportsSubmitted} Reports submitted
                </span>
              </div>
              <div className="mt-5 bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200/50 py-2.5 rounded-2xl">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Seva Score
                </p>
                <h4 className="text-2xl font-display font-extrabold text-slate-800">
                  {topThree[2].points} <span className="text-xs text-slate-500 font-bold">pts</span>
                </h4>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Ranks list for remaining positions */}
      {restEntries.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mt-6">
          <div className="p-4 bg-slate-50/50 border-b border-slate-100">
            <h4 className="font-display text-sm font-bold text-slate-700">
              Honorable Citizen Contributors
            </h4>
          </div>
          <div className="divide-y divide-slate-100">
            {restEntries.map((entry, index) => (
              <div
                key={entry.citizenName}
                className="flex items-center justify-between p-4 hover:bg-slate-50/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getRankBadge(entry.rank || index + 4)}
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">{entry.citizenName}</h5>
                    <p className="text-[10px] text-slate-500">{entry.reportsSubmitted} civic submissions filed</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-indigo-700">{entry.points} pts</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
