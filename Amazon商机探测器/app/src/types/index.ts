export type Decision = "值得继续看" | "可以观察" | "暂不优先";
export type Market = "Saudi" | "UAE";
export type MarketKey = "sa" | "ae";

export interface Candidate {
  slug: string;
  name: string;
  market: Market;
  source: string;
  decision: Decision;
  inCompare: boolean;
  verified: boolean;
  note: string;
  nextStep: string;
  updatedAt: string;
}

export interface Settings {
  defaultMarketKey: MarketKey;
  minimumPriceSar: number;
  trendThreshold: number;
  reviewThreshold: number;
  concentrationThreshold: number;
  defaultSampleSize: number;
  defaultEvidenceCount: number;
  googleRelatedLimit: number;
  amazonRelatedLimit: number;
  amazonRelatedDepth: number;
  requestCapPerRun: number;
}

export interface Integration {
  mode: "mock" | "live";
  dataforseoBaseUrl: string;
  dataforseoLogin: string;
  dataforseoPassword: string;
}

export interface AppState {
  candidatePool: Candidate[];
  compareByMarket: Record<string, string[]>;
  settings: Settings;
  integration: Integration;
}
