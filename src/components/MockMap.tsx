import React, { useMemo } from "react";
import { MapPin, Compass, Shield, Navigation, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface MockMapProps {
  location: string;
}

export default function MockMap({ location }: MockMapProps) {
  const mapData = useMemo(() => {
    const normalized = (location || "").toLowerCase().trim();
    
    // Default centered in Patna
    let x = 150;
    let y = 150;
    let ward = "Ward 22";
    let lat = 25.6112;
    let lng = 85.1414;
    let zone = "Patna Central Division";
    let landmark = "Patna Junction Area";

    if (!normalized) {
      return { x, y, ward, lat, lng, zone, landmark, isResolved: false };
    }

    // Check for specific keywords to place the marker on actual famous Patna layout coordinates
    if (normalized.includes("boring")) {
      x = 85;
      y = 115;
      ward = "Ward 15";
      lat = 25.6185;
      lng = 85.1192;
      zone = "Pataliputra Circle";
      landmark = "Boring Canal Road Corridor";
    } else if (normalized.includes("bailey") || normalized.includes("court")) {
      x = 95;
      y = 165;
      ward = "Ward 28";
      lat = 25.6096;
      lng = 85.1228;
      zone = "New Capital Circle";
      landmark = "Patna High Court Sector";
    } else if (normalized.includes("gandhi maidan") || normalized.includes("golghar")) {
      x = 225;
      y = 105;
      ward = "Ward 30";
      lat = 25.6201;
      lng = 85.1489;
      zone = "Bankipore Circle";
      landmark = "Gandhi Maidan Hub";
    } else if (normalized.includes("kankarbagh")) {
      x = 215;
      y = 225;
      ward = "Ward 45";
      lat = 25.5992;
      lng = 85.1545;
      zone = "Kankarbagh Circle";
      landmark = "Kankarbagh Residential Sector";
    } else if (normalized.includes("patliputra") || normalized.includes("colony")) {
      x = 65;
      y = 85;
      ward = "Ward 12";
      lat = 25.6291;
      lng = 85.1054;
      zone = "Pataliputra Circle";
      landmark = "Patliputra Industrial Area";
    } else if (normalized.includes("fraser") || normalized.includes("dak")) {
      x = 165;
      y = 145;
      ward = "Ward 24";
      lat = 25.6124;
      lng = 85.1368;
      zone = "Bankipore Circle";
      landmark = "Dak Bungalow Junction";
    } else {
      // Generate deterministic hash
      let hash = 0;
      for (let i = 0; i < normalized.length; i++) {
        hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
      }
      // Map to layout boundaries: x in [50, 250], y in [70, 230]
      x = 50 + (Math.abs(hash) % 200);
      y = 70 + (Math.abs(hash >> 3) % 160);
      
      // Deterministic ward number [1, 75]
      const wardNum = 1 + (Math.abs(hash >> 5) % 75);
      const wardZones = ["Pataliputra Circle", "Bankipore Circle", "Kankarbagh Circle", "Nutan Capital Circle", "Azimabad Circle", "City Circle"];
      zone = wardZones[Math.abs(hash >> 8) % wardZones.length];
      ward = `Ward ${wardNum}`;
      landmark = "Resolved Local Area";
      
      // Lat / Lng offset
      lat = 25.5800 + (Math.abs(hash >> 10) % 6000) / 100000;
      lng = 85.0900 + (Math.abs(hash >> 12) % 10000) / 100000;
    }

    return { x, y, ward, lat, lng, zone, landmark, isResolved: true };
  }, [location]);

  return (
    <div id="mock-map-visualizer" className="bg-slate-900 text-slate-100 rounded-2xl p-4 border border-slate-800 shadow-inner flex flex-col space-y-3.5">
      <div className="flex justify-between items-center border-b border-slate-800 pb-2">
        <div className="flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-indigo-400 animate-spin-slow" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            Patna Ward GIS Grid (PMC-V2)
          </span>
        </div>
        <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
          <span className={`w-1.5 h-1.5 rounded-full ${mapData.isResolved ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
          <span className="text-[9px] font-mono font-bold text-slate-300 uppercase">
            {mapData.isResolved ? "Resolved" : "Locating"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* SVG Map Section */}
        <div className="md:col-span-8 bg-slate-950/80 rounded-xl relative overflow-hidden border border-slate-800/60 flex items-center justify-center">
          
          {/* Radar Scanline Effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent h-1/2 w-full animate-radar-scan pointer-events-none" />

          {/* Map Vector Stage */}
          <svg viewBox="0 0 300 300" className="w-full h-auto max-h-[220px] select-none">
            {/* Grid Pattern */}
            <defs>
              <pattern id="mapGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#mapGrid)" />

            {/* Ganga River Flow (North Side / Top) */}
            <path
              d="M -10,35 Q 50,20 120,40 T 250,25 T 320,38"
              fill="none"
              stroke="#1d4ed8"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.3"
            />
            <path
              d="M -10,35 Q 50,20 120,40 T 250,25 T 320,38"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.6"
            />
            <text x="140" y="24" fill="#60a5fa" fontSize="8" fontFamily="monospace" fontWeight="bold" opacity="0.6">
              GANGA RIVER
            </text>

            {/* Gandhi Maidan Circle (East Central) */}
            <circle cx="225" cy="105" r="16" fill="#065f46" opacity="0.25" stroke="#10b981" strokeWidth="1" strokeDasharray="2 1" />
            <text x="225" y="108" textAnchor="middle" fill="#34d399" fontSize="6" fontFamily="sans-serif" fontWeight="bold" opacity="0.7">
              Gandhi Maidan
            </text>

            {/* Primary Arterial Roads */}
            {/* Bailey Road (East-West diagonal) */}
            <path d="M 10,230 L 95,165 L 225,105" fill="none" stroke="#475569" strokeWidth="3" opacity="0.5" />
            <path d="M 10,230 L 95,165 L 225,105" fill="none" stroke="#64748b" strokeWidth="1" opacity="0.8" />
            <text x="35" y="215" fill="#94a3b8" fontSize="6" fontFamily="sans-serif" transform="rotate(-30 35 215)" opacity="0.5">
              BAILEY ROAD
            </text>

            {/* Boring Road Corridor */}
            <path d="M 85,115 L 85,45" fill="none" stroke="#475569" strokeWidth="2.5" opacity="0.5" />
            <path d="M 85,115 L 85,45" fill="none" stroke="#64748b" strokeWidth="0.8" opacity="0.8" />
            <text x="81" y="70" fill="#94a3b8" fontSize="6" fontFamily="sans-serif" transform="rotate(90 81 70)" opacity="0.5">
              BORING ROAD
            </text>

            {/* Patliputra Colony grid */}
            <line x1="20" y1="85" x2="100" y2="85" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="20" y1="105" x2="100" y2="105" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="45" y1="60" x2="45" y2="120" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="65" y1="60" x2="65" y2="120" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

            {/* Kankarbagh grid (South East) */}
            <line x1="170" y1="210" x2="280" y2="210" stroke="#334155" strokeWidth="1" />
            <line x1="170" y1="240" x2="280" y2="240" stroke="#334155" strokeWidth="1" />
            <line x1="200" y1="180" x2="200" y2="270" stroke="#334155" strokeWidth="1" />
            <line x1="240" y1="180" x2="240" y2="270" stroke="#334155" strokeWidth="1" />
            <text x="210" y="260" fill="#94a3b8" fontSize="6" fontFamily="sans-serif" opacity="0.5">
              KANKARBAGH
            </text>

            {/* Secondary Linkages */}
            <path d="M 95,165 L 165,145 L 225,105" fill="none" stroke="#475569" strokeWidth="2" opacity="0.4" />

            {/* Pulse Indicator on resolved map location */}
            {mapData.isResolved && (
              <>
                <circle cx={mapData.x} cy={mapData.y} r="14" fill="#6366f1" opacity="0.15" className="animate-ping" />
                <circle cx={mapData.x} cy={mapData.y} r="6" fill="#6366f1" opacity="0.3" className="animate-pulse" />
              </>
            )}

            {/* Pin Marker */}
            <g transform={`translate(${mapData.x - 7}, ${mapData.y - 18})`}>
              <path
                d="M7.5,0 C3.35,0 0,3.35 0,7.5 C0,13.12 7.5,20 7.5,20 C7.5,20 15,13.12 15,7.5 C15,3.35 11.65,0 7.5,0 Z"
                fill={mapData.isResolved ? "#fb923c" : "#94a3b8"}
                stroke="#ffffff"
                strokeWidth="1"
              />
              <circle cx="7.5" cy="7" r="3" fill="#ffffff" />
            </g>

            {/* Tooltip on marker */}
            {mapData.isResolved && (
              <g transform={`translate(${mapData.x - 45}, ${mapData.y - 32})`}>
                <rect width="90" height="11" rx="3" fill="#1e1b4b" stroke="#4f46e5" strokeWidth="0.5" />
                <text x="45" y="8" textAnchor="middle" fill="#e0e7ff" fontSize="5" fontFamily="monospace" fontWeight="bold">
                  {mapData.ward} SECURE PIN
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Telemetry metadata section */}
        <div className="md:col-span-4 bg-slate-950/40 rounded-xl p-3 border border-slate-800 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5">
            <div>
              <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                Ward Coordinates
              </p>
              <div className="bg-slate-950 px-2 py-1.5 rounded-lg border border-slate-800 font-mono text-[10px] text-emerald-400 flex items-center justify-between mt-1">
                <span>Lat: {mapData.lat.toFixed(5)}° N</span>
                <span>Lng: {mapData.lng.toFixed(5)}° E</span>
              </div>
            </div>

            <div>
              <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                Resolved Ward Zone
              </p>
              <p className="text-slate-200 text-xs font-semibold mt-0.5 truncate flex items-center gap-1">
                <Navigation className="w-3 h-3 text-indigo-400 shrink-0" />
                {mapData.ward} • {mapData.zone}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                Civic Benchmark Landmark
              </p>
              <p className="text-slate-300 text-xs font-medium mt-0.5 truncate">
                {mapData.landmark}
              </p>
            </div>
          </div>

          <div className="bg-indigo-950/30 border border-indigo-900/40 rounded-lg p-2 flex gap-1.5">
            <Shield className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-[9px] font-semibold text-indigo-300 uppercase tracking-wide">
                GIS Lock Confirmed
              </p>
              <p className="text-[8.5px] text-slate-400 leading-tight">
                This report is auto-tagged to Patna Municipal Corporation dispatch corridors.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
