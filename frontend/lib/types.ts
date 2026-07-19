export type User = {
  id: string;
  email: string;
  name: string;
  created_at: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: "bearer";
  user: User;
};

export type Creator = {
  id: string;
  username: string;
  platform: string;
  bio?: string | null;
  followers?: number | null;
  engagement?: number | null;
  category?: string | null;
  location?: string | null;
  website?: string | null;
};

export type ScoreBreakdown = {
  brand_score: number;
  growth_score: number;
  business_score: number;
  consistency_score: number;
  ip_score: number;
  overall_score: number;
};

export type ReportAnalysis = {
  creator_summary: string;
  audience_analysis: string;
  brand_analysis: string;
  sponsorship_estimate: Record<string, string | number>;
  opportunity_score: number;
  score_breakdown: ScoreBreakdown;
  long_form_ip_score: Record<string, number>;
  monetization_recommendations: string[];
  outreach_strategy: {
    conversation_starter: string;
    partnership_ideas: string[];
    collaboration_suggestions: string[];
  };
  assumptions: string[];
};

export type Report = {
  id: string;
  creator: Creator;
  analysis: ReportAnalysis;
  opportunity_score: number;
  generated_at: string;
  saved: boolean;
};

export type SavedProject = {
  id: string;
  status: string;
  notes?: string | null;
  report: Report;
  created_at: string;
};

