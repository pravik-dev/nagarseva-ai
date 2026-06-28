export interface Report {
  id: string;
  citizenName: string;
  location: string;
  image: string; // Base64 image data or sample image URL
  video?: string; // Base64 video data or sample video URL
  category: 'Pothole' | 'Broken Streetlight' | 'Waterlogging' | 'Garbage' | 'Damaged Road' | 'Other';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  summary: string;
  suggestedAction: string;
  estimatedDays: number;
  points: number;
  timestamp: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
}

export interface CivicStats {
  totalReports: number;
  criticalIssues: number;
  resolvedCount: number;
}

export interface LeaderboardEntry {
  citizenName: string;
  reportsSubmitted: number;
  points: number;
  rank?: number;
}
