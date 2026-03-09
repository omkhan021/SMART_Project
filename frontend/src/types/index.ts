export type Platform = 'twitter' | 'instagram' | 'facebook' | 'tiktok' | 'threads' | 'truthsocial';
export type Sentiment = 'positive' | 'negative' | 'neutral';
export type JobStatus = 'pending' | 'scraping' | 'analyzing' | 'completed' | 'failed';

export interface Job {
  jobId: string;
  url: string;
  platform: Platform;
  status: JobStatus;
  progress: number;
  totalComments: number;
  processedComments: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  error: string | null;
}

export interface Comment {
  id: string;
  jobId: string;
  platformId: string;
  username: string;
  displayName: string;
  content: string;
  timestamp: string | null;
  likes: number;
  repliesCount: number;
  sentiment: Sentiment;
  sentimentScore: number;
  location: string | null;
  gender: string | null;
  ageRange: string | null;
  profileUrl: string | null;
  avatarUrl: string | null;
}

export interface TopKeyword {
  word: string;
  count: number;
}

export interface Summary {
  positivePct: number;
  negativePct: number;
  neutralPct: number;
  avgSentimentScore: number;
  topKeywords: TopKeyword[];
  demographics: {
    gender: Record<string, number>;
    age: Record<string, number>;
  };
  timeline: Record<string, number>;
  locations: Record<string, number>;
}

export interface ResultsResponse {
  jobId: string;
  platform: Platform;
  url: string;
  summary: Summary | null;
  comments: {
    data: Comment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
