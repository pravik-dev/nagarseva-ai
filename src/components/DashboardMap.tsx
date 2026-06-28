import React, { useState, useMemo } from "react";
import { AnimatePresence } from "motion/react";
import { 
  MapPin, 
  Compass, 
  AlertCircle, 
  Info, 
  Landmark, 
  X, 
  User, 
  Calendar, 
  Navigation, 
  CheckCircle2, 
  Activity,
  Shield
} from "lucide-react";
import { Report } from "../types";

interface DashboardMapProps {
  reports: Report[];
  onFocusReport?: (report: Report) => void;
}

// Convert address strings and geolocation entries deterministically to Patna coordinate coordinates
export function getCoordsForReport(report: Report) {
  const location = report.location || "";
  
  // 1. Try matching raw latitude and longitude from browser Geolocation API
  const gpsMatch = location.match(/Lat:\s*(-?\d+\.\d+),\s*Lng:\s*(-?\d+\.\d+)/);
  if (gpsMatch) {
    const parsedLat = parseFloat(gpsMatch[1]);
    const parsedLng = parseFloat(gpsMatch[2]);
    // Safety check that coords are close to Patna region (lat ~ 25, lng ~ 85)
    if (parsedLat > 25.0 && parsedLat < 26.5 && parsedLng > 84.5 && parsedLng < 86.0) {
      return { lat: parsedLat, lng: parsedLng };
    }
  }

  // 2. Deterministic landmarks inside Patna, Bihar
  const normalized = location.toLowerCase();
  if (normalized.includes("boring")) {
    return { lat: 25.6185, lng: 85.1192 };
  }
  if (normalized.includes("bailey") || normalized.includes("court")) {
    return { lat: 25.6096, lng: 85.1228 };
  }
  if (normalized.includes("gandhi maidan") || normalized.includes("golghar")) {
    return { lat: 25.6201, lng: 85.1489 };
  }
  if (normalized.includes("kankarbagh")) {
    return { lat: 25.5992, lng: 85.1545 };
  }
  if (normalized.includes("patliputra") || normalized.includes("colony")) {
    return { lat: 25.6291, lng: 85.1054 };
  }
  if (normalized.includes("fraser") || normalized.includes("dak")) {
    return { lat: 25.6124, lng: 85.1368 };
  }

  // 3. Fallback coordinate hash based on report ID to spread out other addresses within Patna
  let hash = 0;
  for (let i = 0; i < report.id.length; i++) {
    hash = report.id.charCodeAt(i) + ((hash << 5) - hash);
  }
  // Max deviation of ~0.015 degrees from center
  const latOffset = ((Math.abs(hash) % 150) - 75) / 5000;
  const lngOffset = ((Math.abs(hash >> 3) % 150) - 75) / 5000;
  
  return {
    lat: 25.6112 + latOffset,
    lng: 85.1414 + lngOffset
  };
}

export default function DashboardMap({ reports, onFocusReport }: DashboardMapProps) {
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const pinColors: Record<string, string> = {
    Low: "#10b981",       // Green
    Medium: "#f59e0b",    // Yellow/Amber
    High: "#ea580c",      // Orange
    Critical: "#e11d48"   // Red
  };

  const bgPinColors: Record<string, string> = {
    Low: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    Medium: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    High: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    Critical: "bg-rose-500/10 text-rose-500 border-rose-500/20"
  };

  // Map lat/lng coordinates to interactive SVG coordinates
  // Width: 600, Height: 380
  const mappedPins = useMemo(() => {
    // Patna bounding box
    const latMin = 25.57;
    const latMax = 25.642;
    const lngMin = 85.08;
    const lngMax = 85.185;

    return reports.map((report) => {
      const coords = getCoordsForReport(report);
      
      // Calculate percentage values
      const xPercent = ((coords.lng - lngMin) / (lngMax - lngMin)) * 100;
      // Invert Y because SVG coordinates increase downwards
      const yPercent = 100 - ((coords.lat - latMin) / (latMax - latMin)) * 100;

      // Restrict within comfortable margins (5% to 95%)
      const x = 5 + (xPercent * 0.9);
      const y = 5 + (yPercent * 0.9);

      return {
        ...report,
        mapX: x,
        mapY: y,
        coords
      };
    });
  }, [reports]);

  return (
    <div id="patna-static-vector-map-card" className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
      {/* Map Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-800 flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600 animate-spin-slow" /> 
            Patna Interactive Ward GIS Telemetry
          </h3>
          <p className="text-[12px] text-slate-500 mt-0.5">
            Real-time visual map layout of Patna, Bihar. Click any glowing pin to dispatch inspect reports.
          </p>
        </div>
        
        {/* Severity Legend */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-200/60 px-3 py-1.5 rounded-2xl">
          {Object.entries(pinColors).map(([severity, color]) => (
            <div key={severity} className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: color }} />
              <span>{severity}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive SVG Vector Map Stage */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl relative overflow-hidden h-[340px] sm:h-[390px] shadow-inner select-none">
          
          {/* Futuristic Cyber Radar Grid Lines */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/[0.02] to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />

          {/* Animated Radar Sweep */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent h-1/3 w-full animate-radar-scan pointer-events-none" />

          {/* Vector Map Container */}
          <svg 
            viewBox="0 0 100 100" 
            preserveAspectRatio="none" 
            className="absolute inset-0 w-full h-full p-2"
          >
            {/* The Holy Ganga River (Northern Border Flow) */}
            <path
              d="M -10,12 Q 30,5 65,15 T 110,8"
              fill="none"
              stroke="#1e3a8a"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.4"
            />
            <path
              d="M -10,12 Q 30,5 65,15 T 110,8"
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.8"
            />

            {/* Bailey Road Diagonal */}
            <path d="M 0,85 L 35,62 L 75,42" fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="1 1" opacity="0.8" />
            
            {/* Boring Road Corridor */}
            <path d="M 32,45 L 32,15" fill="none" stroke="#334155" strokeWidth="0.8" opacity="0.8" />

            {/* Gandhi Maidan Landmark */}
            <circle cx="75" cy="42" r="6" fill="#064e3b" opacity="0.3" stroke="#10b981" strokeWidth="0.3" strokeDasharray="0.5 0.5" />
            
            {/* Patna Junction central point */}
            <circle cx="58" cy="55" r="4" fill="#311042" opacity="0.4" stroke="#c084fc" strokeWidth="0.2" />

            {/* Kankarbagh grid (South East) */}
            <line x1="60" y1="75" x2="105" y2="75" stroke="#1e293b" strokeWidth="0.4" />
            <line x1="60" y1="85" x2="105" y2="85" stroke="#1e293b" strokeWidth="0.4" />
            <line x1="75" y1="65" x2="75" y2="95" stroke="#1e293b" strokeWidth="0.4" />
            <line x1="90" y1="65" x2="90" y2="95" stroke="#1e293b" strokeWidth="0.4" />
          </svg>

          {/* Styled Label overlays */}
          <div className="absolute top-4 left-6 pointer-events-none">
            <span className="text-[10px] font-extrabold text-blue-400 font-mono tracking-widest uppercase opacity-70">
              ~ Ganga River Corridor ~
            </span>
          </div>

          <div className="absolute top-1/3 left-[28%] pointer-events-none transform -rotate-12">
            <span className="text-[8.5px] font-bold text-slate-500 font-mono tracking-widest uppercase opacity-65">
              Boring Canal Rd
            </span>
          </div>

          <div className="absolute top-[52%] left-[4%] pointer-events-none transform -rotate-25">
            <span className="text-[8.5px] font-bold text-slate-500 font-mono tracking-widest uppercase opacity-65">
              Bailey Road Axis
            </span>
          </div>

          <div className="absolute top-[37%] left-[72%] pointer-events-none">
            <span className="text-[9px] font-bold text-emerald-400 font-mono tracking-wider uppercase opacity-75">
              Gandhi Maidan
            </span>
          </div>

          <div className="absolute bottom-5 right-6 pointer-events-none">
            <span className="text-[9px] font-bold text-slate-500 font-mono tracking-widest uppercase opacity-60">
              Kankarbagh Sector
            </span>
          </div>

          {/* Interactive Report Pins */}
          {mappedPins.map((report) => {
            const isSelected = selectedReport?.id === report.id;
            const color = pinColors[report.severity] || "#6366f1";

            return (
              <button
                key={report.id}
                type="button"
                onClick={() => setSelectedReport(report)}
                className="absolute group z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none transition-all duration-300"
                style={{
                  left: `${report.mapX}%`,
                  top: `${report.mapY}%`,
                }}
              >
                {/* Ping Wave Aura */}
                <span 
                  className="absolute -inset-3.5 rounded-full opacity-35 scale-100 group-hover:scale-125 transition-transform duration-500 animate-ping"
                  style={{ backgroundColor: color }}
                />

                {/* Pin Core */}
                <div 
                  className={`relative p-1.5 rounded-full border shadow-lg transition-transform duration-300 ${
                    isSelected 
                      ? "scale-125 bg-white border-slate-900 ring-4 ring-indigo-500/40 z-20" 
                      : "bg-slate-950 border-slate-700 hover:scale-115 group-hover:border-white"
                  }`}
                >
                  <MapPin 
                    className="w-4 h-4 transition-colors" 
                    style={{ color: isSelected ? "#4f46e5" : color }} 
                  />
                </div>

                {/* Quick label on hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-950 text-white border border-slate-800 rounded-lg px-2 py-1 text-[9px] font-bold font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all shadow-xl">
                  {report.category} ({report.id})
                </div>
              </button>
            );
          })}

          {/* Overlay Coordinates & Compass hud */}
          <div className="absolute bottom-4 left-4 bg-slate-950/80 border border-slate-800 rounded-xl p-2 font-mono text-[9px] text-slate-400 flex flex-col gap-0.5 shadow-md">
            <span className="text-indigo-400 font-bold">PATNA REGIONAL GRID</span>
            <span>ZOOM: AUTOMATIC FIT</span>
            <span>MARKERS: {reports.length} DETECTED</span>
          </div>
        </div>

        {/* Selected Landmark / Info Window Side Pane */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {selectedReport ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 h-full flex flex-col justify-between transition-all">
                {/* Popup Header */}
                <div className="space-y-2.5">
                  <div className="flex justify-between items-start">
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border uppercase tracking-wider ${bgPinColors[selectedReport.severity]}`}>
                      {selectedReport.category} • {selectedReport.severity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedReport(null)}
                      className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-lg transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="border-b border-slate-200/60 pb-3">
                    <h4 className="text-slate-900 font-bold text-sm tracking-tight">
                      {selectedReport.summary || "No description provided."}
                    </h4>
                    <span className="text-[11px] text-slate-500 mt-1 block truncate font-medium">
                      📍 {selectedReport.location}
                    </span>
                  </div>

                  {/* Citizen Metadata */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-white border border-slate-200/50 p-2 rounded-xl">
                      <span className="text-[9.5px] font-bold text-slate-400 uppercase block tracking-wider">Reporter</span>
                      <span className="text-slate-700 font-bold flex items-center gap-1 mt-0.5">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {selectedReport.citizenName}
                      </span>
                    </div>

                    <div className="bg-white border border-slate-200/50 p-2 rounded-xl">
                      <span className="text-[9.5px] font-bold text-slate-400 uppercase block tracking-wider">Created</span>
                      <span className="text-slate-700 font-medium flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {selectedReport.createdAt ? selectedReport.createdAt.split("T")[0] : "Just now"}
                      </span>
                    </div>
                  </div>

                  {/* AI Solution Dispatch Advice */}
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-indigo-700 uppercase tracking-wide">
                      <Shield className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      Suggested Action Plan
                    </div>
                    <p className="text-[11.5px] text-indigo-950 leading-relaxed font-medium">
                      {selectedReport.suggestedAction}
                    </p>
                  </div>
                </div>

                {/* Focus CTA */}
                {onFocusReport && (
                  <button
                    type="button"
                    onClick={() => {
                      onFocusReport(selectedReport);
                    }}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <Activity className="w-4 h-4 text-emerald-400" />
                    Locate in Audit Ledger
                  </button>
                )}
              </div>
            ) : (
              <div className="border border-dashed border-slate-200 rounded-2xl p-5 flex flex-col items-center justify-center text-center h-full min-h-[220px] bg-slate-50/50 space-y-3">
                <div className="p-3 bg-white border border-slate-100 rounded-full shadow-sm text-slate-400">
                  <Navigation className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    No Pin Selected
                  </h4>
                  <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto mt-1 leading-relaxed">
                    Select any issue on the grid map to explore real-time telemetry details and AI dispatch records.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
