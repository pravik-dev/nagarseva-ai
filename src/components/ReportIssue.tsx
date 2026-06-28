import React, { useState, useRef, useEffect } from "react";
import { 
  Upload, Image as ImageIcon, MapPin, Sparkles, Loader2, 
  CheckCircle, AlertCircle, Calendar, ShieldAlert, ArrowRight, RefreshCw 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Report } from "../types";
import MockMap from "./MockMap";

// High-quality public sample images of typical civic issues for instant testing
const SAMPLE_PRESETS = [
  {
    id: "sample_pothole",
    name: "Urban Pothole",
    category: "Pothole",
    url: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=500",
    desc: "Indian municipal street with large asphalt crater."
  },
  {
    id: "sample_garbage",
    name: "Overflowing Garbage",
    category: "Garbage",
    url: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=500",
    desc: "Piles of plastic and dry waste accumulating in public space."
  },
  {
    id: "sample_waterlogging",
    name: "Monsoon Waterlogging",
    category: "Waterlogging",
    url: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=500",
    desc: "Rainwater stagnant on a city road lane."
  },
  {
    id: "sample_streetlight",
    name: "Broken Streetlight",
    category: "Broken Streetlight",
    url: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&q=80&w=500",
    desc: "Flickering dark post on twilight street."
  }
];

const SAMPLE_VIDEO_PRESETS = [
  {
    id: "sample_video_water",
    name: "Clogged Drain Clip",
    category: "Waterlogging",
    url: "https://www.w3schools.com/html/movie.mp4",
    desc: "Short footage of liquid discharge."
  },
  {
    id: "sample_video_light",
    name: "Streetlight Monitor Clip",
    category: "Broken Streetlight",
    url: "https://www.w3schools.com/html/mov_bbb.mp4",
    desc: "Short video monitoring street safety."
  }
];

// Reassuring civic AI loading statements
const LOADING_STEPS = [
  "Initializing Gemini-3.5-flash vision engine...",
  "Running edge detection for structural potholes & craters...",
  "Analyzing waste volume and sanitation hazard thresholds...",
  "Determining severity rating and safety impacts...",
  "Formulating standard municipal repair action plans...",
  "Calibrating estimated ward resolution timelines..."
];

interface ReportIssueProps {
  onReportSubmitted: (newReport: Report) => void;
}

export default function ReportIssue({ onReportSubmitted }: ReportIssueProps) {
  // Form State
  const [citizenName, setCitizenName] = useState("");
  const [location, setLocation] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState("image/jpeg");
  
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoMimeType, setVideoMimeType] = useState("video/mp4");
  const [activeMediaTab, setActiveMediaTab] = useState<"photo" | "video">("photo");
  
  // AI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<{
    category: 'Pothole' | 'Broken Streetlight' | 'Waterlogging' | 'Garbage' | 'Damaged Road' | 'Other';
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    summary: string;
    suggestedAction: string;
    estimatedDays: number;
    isAIFallback?: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // New states for animated civic issue analysis sequence
  const [analysisStep, setAnalysisStep] = useState(0);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [pendingResult, setPendingResult] = useState<any>(null);

  const ANALYSIS_STEPS = [
    { label: "Scanning issue type", emoji: "🔍", text: "Scanning issue type..." },
    { label: "Detecting location context", emoji: "📍", text: "Detecting location context..." },
    { label: "Assessing severity level", emoji: "⚠️", text: "Assessing severity level..." },
    { label: "Generating action report", emoji: "🤖", text: "Generating action report..." },
  ];

  // Unified effect for smooth civic analysis step progress
  useEffect(() => {
    if (!isAnalyzing) {
      setAnalysisStep(0);
      setAnalysisProgress(0);
      setPendingResult(null);
      return;
    }

    const startTime = Date.now();
    let isFinished = false;

    const interval = setInterval(() => {
      // If we have a pendingResult, we want to fast-forward the progress to 100%
      if (pendingResult) {
        setAnalysisProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            if (!isFinished) {
              isFinished = true;
              // Add a slight delay to let the user enjoy the 100% visual completion
              setTimeout(() => {
                setAnalysisResult(pendingResult);
                setIsAnalyzing(false);
                setPendingResult(null);
              }, 400);
            }
            return 100;
          }
          // Increment fast to 100
          const stepSize = Math.max(8, Math.floor((100 - prev) / 3));
          return Math.min(100, prev + stepSize);
        });
        // Set final step as active
        setAnalysisStep(3);
        return;
      }

      const elapsed = Date.now() - startTime;

      // Map elapsed time to steps and approximate progress
      // Step 0: "🔍 Scanning issue type..." (0s - 1s)
      // Step 1: "📍 Detecting location context..." (1s - 2s)
      // Step 2: "⚠️ Assessing severity level..." (2s - 3s)
      // Step 3: "🤖 Generating action report..." (3s onwards)
      let currentStep = 0;
      let progress = 0;

      if (elapsed < 1000) {
        currentStep = 0;
        progress = (elapsed / 1000) * 25;
      } else if (elapsed < 2000) {
        currentStep = 1;
        progress = 25 + ((elapsed - 1000) / 1000) * 25;
      } else if (elapsed < 3000) {
        currentStep = 2;
        progress = 50 + ((elapsed - 2000) / 1000) * 25;
      } else {
        currentStep = 3;
        // Asymptotically approach 95%
        const remaining = elapsed - 3000;
        progress = 75 + 20 * (1 - Math.exp(-remaining / 2500));
      }

      setAnalysisStep(currentStep);
      setAnalysisProgress(Math.min(95, Math.round(progress)));
    }, 40);

    return () => {
      clearInterval(interval);
    };
  }, [isAnalyzing, pendingResult]);

  // Status
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Loading animation interval
  const loadingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Helper to resize image base64 data to prevent payload-too-large "Failed to fetch" errors
  const resizeImageBase64 = (base64Str: string, maxDim: number = 1024): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width <= maxDim && height <= maxDim) {
          resolve(base64Str);
          return;
        }

        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const resizedBase64 = canvas.toDataURL("image/jpeg", 0.85);
          resolve(resizedBase64);
        } else {
          resolve(base64Str);
        }
      };
      img.onerror = () => {
        resolve(base64Str);
      };
      img.src = base64Str;
    });
  };

  // Helper to convert URL to Base64 using canvas
  const selectPresetImage = async (url: string, presetCategory: string) => {
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      // Set the public preset URL directly as the preview for zero latency
      setImagePreview(url);
      setMimeType("image/jpeg");

      // Send to Gemini analyze API using optimized mediaUrl parameter
      await triggerGeminiAnalysis("", "image/jpeg", presetCategory, false, url);
    } catch (err: any) {
      console.error(err);
      setError("Failed to process preset image. Please try uploading your own photo instead.");
      setIsAnalyzing(false);
    }
  };

  // Helper to validate video duration
  const checkVideoDuration = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        resolve(video.duration <= 30);
      };
      video.onerror = () => {
        resolve(false);
      };
      video.src = URL.createObjectURL(file);
    });
  };

  // Helper to extract a high-quality frame from a video file to avoid payload limits
  const extractVideoFrame = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.preload = "auto";
      video.muted = true;
      video.playsInline = true;

      const url = URL.createObjectURL(file);
      video.src = url;

      video.onloadeddata = () => {
        // Seek to 1 second (or midpoint if shorter) to find a good frame
        video.currentTime = Math.min(1, video.duration / 2 || 0);
      };

      video.onseeked = () => {
        try {
          const canvas = document.createElement("canvas");
          // Max dimension for the video frame is 1024 to keep the payload super small and fast
          const maxDim = 1024;
          let width = video.videoWidth || 640;
          let height = video.videoHeight || 360;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(video, 0, 0, width, height);
            const frameBase64 = canvas.toDataURL("image/jpeg", 0.85);
            resolve(frameBase64);
          } else {
            resolve("");
          }
        } catch (e) {
          resolve("");
        } finally {
          URL.revokeObjectURL(url);
        }
      };

      video.onerror = () => {
        URL.revokeObjectURL(url);
        resolve("");
      };
    });
  };

  // Helper to convert Video URL to Base64
  const selectPresetVideo = async (url: string, presetCategory: string) => {
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      // Set the public preset video URL directly as the preview for zero latency
      setVideoPreview(url);
      setVideoMimeType("video/mp4");

      // Send to Gemini analyze API using optimized mediaUrl parameter
      await triggerGeminiAnalysis("", "video/mp4", presetCategory, true, url);
    } catch (err: any) {
      console.error(err);
      setError("Failed to process preset video. Please try uploading your own video clip instead.");
      setIsAnalyzing(false);
    }
  };

  // Trigger Gemini Analysis Call
  const triggerGeminiAnalysis = async (base64Str: string, type: string, hint?: string, isVideoType: boolean = false, mediaUrl?: string) => {
    try {
      const payload: any = {
        mimeType: type,
        categoryHint: hint
      };
      if (mediaUrl) {
        payload.mediaUrl = mediaUrl;
        payload.isVideo = isVideoType;
      } else {
        if (isVideoType) {
          payload.videoBase64 = base64Str;
        } else {
          payload.imageBase64 = base64Str;
        }
      }

      const res = await fetch("/api/reports/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.details || "Failed to analyze media.");
      }

      setPendingResult(data);
    } catch (err: any) {
      console.error(err);
      let userFriendlyError = err.message || "An error occurred during AI analysis. Please ensure your GEMINI_API_KEY is active.";
      if (userFriendlyError.includes("Failed to fetch")) {
        userFriendlyError = "Network connection failed or media payload size exceeded limits. Please check your internet connection or upload a smaller file.";
      }
      setError(userFriendlyError);
      setIsAnalyzing(false);
    }
  };

  // Handle Drag & Drop / File Select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }

    setError(null);
    setAnalysisResult(null);
    setIsAnalyzing(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64data = reader.result as string;
      setImagePreview(base64data);
      
      // Downscale to prevent payload body limits on nginx/proxy
      const resizedBase64 = await resizeImageBase64(base64data);
      setMimeType(file.type);
      await triggerGeminiAnalysis(resizedBase64, file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processSelectedVideoFile(file);
    }
  };

  const processSelectedVideoFile = async (file: File) => {
    if (!file.type.startsWith("video/")) {
      setError("Please upload a valid video file.");
      return;
    }

    // Verify duration (max 30s)
    const isDurationValid = await checkVideoDuration(file);
    if (!isDurationValid) {
      setError("Selected video is longer than 30 seconds. Please select a shorter video of max 30 seconds.");
      return;
    }

    setError(null);
    setAnalysisResult(null);
    setIsAnalyzing(true);

    try {
      // 1. Extract a downscaled frame to use for the AI diagnosis (ultra fast and lightweight)
      const frameBase64 = await extractVideoFrame(file);
      if (!frameBase64) {
        throw new Error("Could not extract frame from the video file.");
      }

      // 2. Check size. If the video is larger than 2.5MB, we use the extracted frame as a snapshot image report
      // to avoid triggering 413 Payload Too Large or Failed to Fetch on submission.
      const isTooLarge = file.size > 2.5 * 1024 * 1024;
      if (isTooLarge) {
        setVideoPreview(null);
        setImagePreview(frameBase64);
        setMimeType("image/jpeg");
        setActiveMediaTab("photo");
        
        setError("Note: Video file size is large. We have automatically captured a high-quality snapshot frame for fast submission.");
        await triggerGeminiAnalysis(frameBase64, "image/jpeg", undefined, false);
      } else {
        // For small videos, we can load the base64 for full persistence & playback
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64data = reader.result as string;
          setVideoPreview(base64data);
          setVideoMimeType(file.type);
          // Use the super-lightweight extracted image frame for Gemini so it is instant
          await triggerGeminiAnalysis(frameBase64, "image/jpeg", undefined, false);
        };
        reader.readAsDataURL(file);
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to analyze video. Please try uploading a photo of the issue instead.");
      setIsAnalyzing(false);
    }
  };

  const [isDetecting, setIsDetecting] = useState(false);

  // Detect Current Location with Realistic Indian Addresses & Browser Geolocation API
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser. Using Patna fallback.");
      useFallbackLocation();
      return;
    }

    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Attempt a fast, free reverse geocode lookup
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { "Accept-Language": "en" } }
          );
          if (response.ok) {
            const data = await response.json();
            if (data && data.display_name) {
              setLocation(data.display_name);
              setIsDetecting(false);
              return;
            }
          }
          // Fallback to high-quality coordinate label if fetch fails
          setLocation(`Patna GPS Pin (Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}), Bihar, India`);
        } catch (err) {
          setLocation(`Patna GPS Pin (Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}), Bihar, India`);
        }
        setIsDetecting(false);
      },
      (geoError) => {
        console.warn("Geolocation permission denied or timed out. Falling back to Patna landmark.", geoError);
        useFallbackLocation();
        setIsDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const useFallbackLocation = () => {
    const indianLocations = [
      "Boring Canal Road, Near Panchmukhi Mandir, Patna, Bihar 800001",
      "Bailey Road, Near Patna High Court, Patna, Bihar 800001",
      "Fraser Road, Near Dak Bungalow Crossing, Patna, Bihar 800001",
      "Gandhi Maidan Road, Near Golghar, Patna, Bihar 800001",
      "Kankarbagh Main Road, Near Shalimar Cold Storage, Patna, Bihar 800020",
      "Patliputra Colony, Near Patliputra Park, Patna, Bihar 800013"
    ];
    // Select randomly
    const randomAddress = indianLocations[Math.floor(Math.random() * indianLocations.length)];
    setLocation(randomAddress);
  };

  // Final submit to DB
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!citizenName.trim()) {
      setError("Please enter your name to register points.");
      return;
    }
    if (!location.trim()) {
      setError("Please specify the civic issue location.");
      return;
    }
    if (!analysisResult) {
      setError("Please upload and analyze a photo or video of the civic issue first.");
      return;
    }

    try {
      const payload = {
        citizenName,
        location,
        image: imagePreview,
        video: videoPreview,
        ...analysisResult
      };

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to submit report.");
      }

      const newReport = await res.json();
      setIsSubmitted(true);
      onReportSubmitted(newReport);

      // Reset form fields after brief delay
      setTimeout(() => {
        setCitizenName("");
        setLocation("");
        setImagePreview(null);
        setVideoPreview(null);
        setAnalysisResult(null);
        setIsSubmitted(false);
      }, 3000);

    } catch (err: any) {
      setError(err.message || "Failed to save report.");
    }
  };

  const resetForm = () => {
    setImagePreview(null);
    setVideoPreview(null);
    setAnalysisResult(null);
    setError(null);
    setIsAnalyzing(false);
  };

  return (
    <div id="report-issue-container" className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wider font-display inline-flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> Citizens' Ward Desk
        </span>
        <h2 className="font-display text-3xl font-extrabold text-slate-800 mt-2">
          File a Hyperlocal Civic Report
        </h2>
        <p className="text-slate-600 max-w-lg mx-auto mt-1 text-sm">
          Upload an image of a grievance. Our Gemini AI analyzes the issue immediately to generate standardized records for municipal priority dispatch.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {isSubmitted ? (
          <motion.div
            key="success-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white border-2 border-emerald-500 rounded-3xl p-10 text-center shadow-xl max-w-xl mx-auto"
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-10 h-10 text-emerald-600 animate-bounce" />
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-800">
              Jai Hind! Report Logged.
            </h3>
            <p className="text-slate-600 mt-2 text-sm">
              Your civic submission has been added to the public ward ledger. 
              You have been awarded <strong className="text-emerald-600 font-semibold">+10 Seva Points</strong> on the citizen leaderboard!
            </p>
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 mt-6 text-emerald-800 text-xs inline-block">
              Thank you for playing your part in keeping our neighborhood clean, safe, and robust!
            </div>
          </motion.div>
        ) : (
          <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Side: Citizen Info & Image Upload */}
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
                <h4 className="font-display text-lg font-bold text-slate-700 border-b border-slate-100 pb-2">
                  1. Citizen & Location details
                </h4>
                
                <div>
                  <label className="block text-slate-600 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                    Submitter Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name (e.g. Ramesh Kumar)"
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 text-xs font-semibold mb-1.5 uppercase tracking-wider flex justify-between items-center">
                    Grievance Location
                    <button
                      type="button"
                      disabled={isDetecting}
                      onClick={detectLocation}
                      className={`text-xs font-bold flex items-center gap-1 transition-colors ${
                        isDetecting ? "text-slate-400 cursor-not-allowed" : "text-indigo-600 hover:text-indigo-800"
                      }`}
                    >
                      <MapPin className={`w-3.5 h-3.5 ${isDetecting ? "animate-bounce text-indigo-400" : ""}`} /> 
                      {isDetecting ? "Detecting GPS..." : "Auto-Fill Location"}
                    </button>
                  </label>
                  <div className="relative mb-3.5">
                    <input
                      type="text"
                      required
                      placeholder="Street, neighborhood, city, state"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-colors"
                    />
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>

                  {/* Mock Map Live GIS Visualization */}
                  <MockMap location={location} />
                </div>
              </div>

              {/* Media Input Container */}
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                  <h4 className="font-display text-lg font-bold text-slate-700">
                    2. Upload Issue Media
                  </h4>
                  {(imagePreview || videoPreview) && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1 transition-colors font-semibold"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Clear Selection
                    </button>
                  )}
                </div>

                {/* Sub-tabs selection */}
                <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200/50">
                  <button
                    type="button"
                    onClick={() => setActiveMediaTab("photo")}
                    className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                      activeMediaTab === "photo"
                        ? "bg-white text-slate-800 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    📷 Photograph
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMediaTab("video")}
                    className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                      activeMediaTab === "video"
                        ? "bg-white text-slate-800 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    🎥 Video Clip (Max 30s)
                  </button>
                </div>

                {/* Active Media Upload Zone */}
                {activeMediaTab === "photo" ? (
                  <div>
                    {!imagePreview && !isAnalyzing ? (
                      <div>
                        {/* Drag and Drop Zone */}
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50 hover:bg-indigo-50/20 rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 group"
                        >
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                          />
                          <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                            <Upload className="w-5 h-5 text-slate-500 group-hover:text-indigo-600" />
                          </div>
                          <p className="text-sm font-semibold text-slate-700">
                            Drag and drop civic issue photo here
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            or click to browse local files (JPEG, PNG, WEBP)
                          </p>
                        </div>

                        {/* Presets Grid */}
                        <div className="mt-5">
                          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2.5">
                            No image handy? Test with preset Indian samples:
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            {SAMPLE_PRESETS.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => selectPresetImage(p.url, p.category)}
                                className="flex items-center gap-2.5 p-2 bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-200 rounded-xl text-left transition-all text-xs text-slate-700 font-medium group"
                              >
                                <img
                                  src={p.url}
                                  alt={p.name}
                                  referrerPolicy="no-referrer"
                                  className="w-10 h-10 rounded-lg object-cover bg-slate-200 border border-slate-100 group-hover:scale-105 transition-transform"
                                />
                                <div>
                                  <p className="font-semibold text-slate-800 line-clamp-1">{p.name}</p>
                                  <p className="text-slate-600 text-[10px]">{p.category}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : imagePreview ? (
                      <div className="space-y-4">
                        <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-100">
                          <img
                            src={imagePreview}
                            alt="Civic Grievance Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center gap-1.5 font-medium">
                          <CheckCircle className="w-4 h-4" /> Photograph uploaded successfully
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div>
                    {!videoPreview && !isAnalyzing ? (
                      <div>
                        {/* Video Drag & Drop Zone */}
                        <div
                          onClick={() => videoInputRef.current?.click()}
                          className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50 hover:bg-indigo-50/20 rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 group"
                        >
                          <input
                            type="file"
                            ref={videoInputRef}
                            onChange={handleVideoFileChange}
                            accept="video/*"
                            className="hidden"
                          />
                          <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                            <Upload className="w-5 h-5 text-slate-500 group-hover:text-indigo-600" />
                          </div>
                          <p className="text-sm font-semibold text-slate-700">
                            Drag and drop short civic issue video here
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            or click to browse local video files (MP4, WEBM, max 30s)
                          </p>
                        </div>

                        {/* Video Presets Grid */}
                        <div className="mt-5">
                          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2.5">
                            No video handy? Test with sample clips:
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            {SAMPLE_VIDEO_PRESETS.map((vp) => (
                              <button
                                key={vp.id}
                                type="button"
                                onClick={() => selectPresetVideo(vp.url, vp.category)}
                                className="flex items-center gap-2.5 p-2.5 bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-200 rounded-xl text-left transition-all text-xs text-slate-700 font-medium group"
                              >
                                <div className="w-10 h-10 rounded-lg bg-slate-200 border border-slate-100 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                                  <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-800 line-clamp-1">{vp.name}</p>
                                  <p className="text-slate-600 text-[10px]">{vp.category}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : videoPreview ? (
                      <div className="space-y-4">
                        {/* Video Preview */}
                        <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-black shadow-inner">
                          <video
                            src={videoPreview}
                            controls
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center gap-1.5 font-medium">
                          <CheckCircle className="w-4 h-4" /> Video uploaded and verified successfully (Max 30s)
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}

                {/* Loading State */}
                {isAnalyzing && (
                  <div className="py-10 text-center bg-emerald-50/20 border border-emerald-100/70 rounded-2xl p-6 space-y-4">
                    <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto" />
                    <div className="space-y-1">
                      <p className="text-slate-800 font-semibold text-sm">
                        AI Diagnosis Engine Active
                      </p>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        We are currently scanning your media file using the Gemini multimodal vision model.
                      </p>
                    </div>
                    
                    {/* Compact progress indicator */}
                    <div className="max-w-xs mx-auto space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] text-emerald-700 font-semibold uppercase tracking-wider">
                        <span className="animate-pulse">{ANALYSIS_STEPS[analysisStep]?.text}</span>
                        <span>{analysisProgress}%</span>
                      </div>
                      <div className="bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/50">
                        <div
                          style={{ width: `${analysisProgress}%` }}
                          className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Side: Gemini AI Diagnosis Output */}
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm min-h-[350px] flex flex-col justify-between">
                <div>
                  <h4 className="font-display text-lg font-bold text-slate-700 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-indigo-500 fill-indigo-100" />
                    3. Gemini AI Analysis Results
                  </h4>

                  {error && (
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 mt-4 text-xs text-rose-800 flex gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Error:</span> {error}
                      </div>
                    </div>
                  )}

                  {!analysisResult && !isAnalyzing && !error && (
                    <div className="flex flex-col items-center justify-center text-center py-20 text-slate-400">
                      <ImageIcon className="w-14 h-14 mb-3 text-slate-300" />
                      <p className="font-semibold text-slate-600">No Image Analyzed</p>
                      <p className="text-xs max-w-xs mt-1">
                        Select a preset or upload your photo to trigger automatic categorical tagging and resolution drafting.
                      </p>
                    </div>
                  )}

                  {isAnalyzing && (
                    <div className="bg-emerald-50/20 border border-emerald-100/70 p-6 rounded-2xl mt-4 space-y-6">
                      <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-emerald-600 animate-pulse" />
                          <h5 className="font-display font-bold text-sm text-slate-800">
                            NagarSeva AI Diagnostics Active
                          </h5>
                        </div>
                        <div className="font-mono text-xs font-bold text-emerald-600 bg-emerald-100 px-2.5 py-1 rounded-full animate-pulse">
                          {analysisProgress}%
                        </div>
                      </div>

                      {/* Scanning Visual Representation */}
                      <div className="relative h-24 rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center border border-slate-800 shadow-inner group">
                        {imagePreview || videoPreview ? (
                          <>
                            {imagePreview ? (
                              <img
                                src={imagePreview}
                                alt="Civic Grievance Preview"
                                className="absolute inset-0 w-full h-full object-cover opacity-30"
                              />
                            ) : (
                              <video
                                src={videoPreview || ""}
                                className="absolute inset-0 w-full h-full object-cover opacity-30"
                                muted
                                autoPlay
                                loop
                              />
                            )}
                            {/* Scanning horizontal laser line */}
                            <motion.div
                              animate={{ top: ["0%", "100%", "0%"] }}
                              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                              className="absolute left-0 w-full h-0.5 bg-emerald-500 shadow-[0_0_15px_#10b981,0_0_5px_#10b981]"
                            />
                            {/* Matrix green grid effect */}
                            <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />
                          </>
                        ) : (
                          <Sparkles className="w-10 h-10 text-emerald-500/50 animate-spin" />
                        )}
                        <span className="relative z-10 font-mono text-[10px] text-emerald-400 bg-slate-950/80 px-2 py-1 rounded border border-emerald-500/20 shadow-sm tracking-widest uppercase">
                          {analysisProgress === 100 ? "Ready to Draft" : `Analyzing ${activeMediaTab}...`}
                        </span>
                      </div>

                      {/* Steps checklist */}
                      <div className="space-y-3">
                        {ANALYSIS_STEPS.map((step, idx) => {
                          const isCompleted = analysisStep > idx || analysisProgress === 100;
                          const isActive = analysisStep === idx && analysisProgress < 100;
                          const isPending = analysisStep < idx;

                          return (
                            <div
                              key={step.label}
                              className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                                isCompleted
                                  ? "bg-emerald-50/50 border-emerald-100 text-emerald-900"
                                  : isActive
                                  ? "bg-white border-emerald-400/80 text-emerald-700 shadow-sm font-semibold scale-[1.01]"
                                  : "bg-slate-50/30 border-slate-100 text-slate-400"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className={`text-base transition-transform ${isActive ? "animate-bounce" : ""}`}>
                                  {step.emoji}
                                </span>
                                <span className="text-xs">{step.text}</span>
                              </div>
                              <div>
                                {isCompleted ? (
                                  <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white"
                                  >
                                    <CheckCircle className="w-3.5 h-3.5" />
                                  </motion.div>
                                ) : isActive ? (
                                  <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
                                ) : (
                                  <div className="w-2 h-2 rounded-full bg-slate-300 mx-1.5" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Continuous Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 uppercase tracking-widest px-1">
                          <span>NagarSeva AI Core</span>
                          <span>{analysisProgress}% Complete</span>
                        </div>
                        <div className="bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200/50 p-[2px]">
                          <div
                            style={{ width: `${analysisProgress}%` }}
                            className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-300 ease-out shadow-[0_0_12px_rgba(16,185,129,0.3)] relative overflow-hidden"
                          >
                            {/* Scanning light streak animation inside progress bar */}
                            <div className="absolute inset-0 bg-white/20 animate-[pulse_1.5s_infinite] bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] bg-[size:200%_100%]" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {analysisResult && !isAnalyzing && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-4 space-y-4"
                    >
                      {analysisResult.isAIFallback && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-800 flex gap-2">
                          <AlertCircle className="w-4.5 h-4.5 shrink-0 text-amber-600 mt-0.5" />
                          <div>
                            <span className="font-bold">Ward Fallback System:</span> The primary Gemini service is experiencing peak demand. To keep your workflow seamless, we used the local ward edge-triage module to draft this repair report.
                          </div>
                        </div>
                      )}

                      <div className="flex gap-3">
                        <div className="w-1/2">
                          <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                            Detected Category
                          </label>
                          <select
                            value={analysisResult.category}
                            onChange={(e) => setAnalysisResult({
                              ...analysisResult,
                              category: e.target.value as any
                            })}
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                          >
                            <option value="Pothole">Pothole</option>
                            <option value="Broken Streetlight">Broken Streetlight</option>
                            <option value="Waterlogging">Waterlogging</option>
                            <option value="Garbage">Garbage</option>
                            <option value="Damaged Road">Damaged Road</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div className="w-1/2">
                          <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                            Severity Level
                          </label>
                          <select
                            value={analysisResult.severity}
                            onChange={(e) => setAnalysisResult({
                              ...analysisResult,
                              severity: e.target.value as any
                            })}
                            className={`w-full px-3 py-1.5 border rounded-lg text-xs font-bold focus:outline-none ${
                              analysisResult.severity === "Critical" ? "bg-red-50 text-red-700 border-red-200" :
                              analysisResult.severity === "High" ? "bg-orange-50 text-orange-700 border-orange-200" :
                              analysisResult.severity === "Medium" ? "bg-amber-50 text-amber-700 border-amber-200" :
                              "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                          Issue Description Summary
                        </label>
                        <textarea
                          rows={2}
                          value={analysisResult.summary}
                          onChange={(e) => setAnalysisResult({
                            ...analysisResult,
                            summary: e.target.value
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                          AI Suggested Action Plan (For Municipal Ward)
                        </label>
                        <textarea
                          rows={3}
                          value={analysisResult.suggestedAction}
                          onChange={(e) => setAnalysisResult({
                            ...analysisResult,
                            suggestedAction: e.target.value
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="flex items-center gap-4 bg-indigo-50/50 p-3.5 rounded-xl border border-indigo-100">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                          <Calendar className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                            Est. Ward Resolution Days
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={30}
                            value={analysisResult.estimatedDays}
                            onChange={(e) => setAnalysisResult({
                              ...analysisResult,
                              estimatedDays: Number(e.target.value)
                            })}
                            className="w-20 bg-transparent border-b border-indigo-200 text-sm font-bold text-indigo-800 focus:outline-none text-center"
                          />
                        </div>
                        <div className="text-[10px] text-indigo-600 font-mono font-semibold uppercase text-right leading-relaxed">
                          Ward Priority<br />Code:{" "}
                          <span className="font-bold">
                            {analysisResult.severity === "Critical" ? "P1" :
                             analysisResult.severity === "High" ? "P2" :
                             analysisResult.severity === "Medium" ? "P3" : "P4"}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="pt-6 border-t border-slate-100 mt-6 flex justify-end gap-3">
                  <button
                    type="submit"
                    disabled={!analysisResult || isAnalyzing}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-display font-semibold py-3 px-6 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
                  >
                    Register Civic Grievance
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </AnimatePresence>
    </div>
  );
}
