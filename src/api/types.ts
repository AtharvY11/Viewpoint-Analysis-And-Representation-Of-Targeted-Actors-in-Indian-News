import { VartaTuple } from '@/types';

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'offline';
  model_version: string;
  device: string;
  max_input_chars: number;
}

export interface ExtractedDocument {
  doc_id: string;
  title: string;
  text: string;
  ground_truth?: VartaTuple[];
}

export interface ExtractResponse {
  documents: ExtractedDocument[];
  warnings: string[];
}

export interface AnalyzeRequest {
  text: string;
  language?: 'auto' | 'English' | 'Hindi';
}

export interface AnalyzeResponse {
  request_id: string;
  model_version: string;
  latency_ms: number;
  language: 'English' | 'Hindi';
  tuples: VartaTuple[];
  warnings: string[];
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}
