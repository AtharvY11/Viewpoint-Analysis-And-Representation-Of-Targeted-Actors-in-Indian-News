export type Polarity = 'Positive' | 'Negative' | 'Factual' | null;
export type Intensity = 'High' | 'Medium' | 'Low' | null;

export interface VartaTuple {
  target_entity: string;
  opinion_by_target_entity: string;
  opinion_on_target_entity: string;
  polarity_towards_target_entity: Polarity;
  intensity: Intensity;
  confidence?: {
    polarity: number;
    intensity: number;
  };
  needs_review?: boolean;
}

export interface AnalysisResult {
  id: string;
  title: string;
  language: 'English' | 'Hindi';
  text: string;
  tuples: VartaTuple[];
  model_version: string;
  latency_ms: number;
  created_at: string;
  ground_truth?: VartaTuple[];
}

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'offline';
  model_version: string;
  device: string;
  max_input_chars: number;
}
