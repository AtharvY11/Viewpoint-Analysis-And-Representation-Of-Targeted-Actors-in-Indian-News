import { HealthResponse, ExtractResponse, AnalyzeResponse, AnalyzeRequest } from './types';

export class HttpAdapter {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string = '') {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.apiKey = apiKey;
  }

  private async fetchWithRetry(
    endpoint: string,
    options: RequestInit = {},
    retries = 2,
    delayMs = 1500
  ): Promise<Response> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'ngrok-skip-browser-warning': '1',
      ...(options.headers as Record<string, string>),
    };

    if (this.apiKey) {
      headers['X-API-Key'] = this.apiKey;
    }

    // Set 120s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000);

    const mergedSignal = options.signal || controller.signal;

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: mergedSignal,
      });

      clearTimeout(timeoutId);

      // Retry on 503 Service Unavailable (cold GPU waking up)
      if (response.status === 503 && retries > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
        return this.fetchWithRetry(endpoint, options, retries - 1, delayMs * 2);
      }

      return response;
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (retries > 0 && err.name !== 'AbortError') {
        await new Promise((r) => setTimeout(r, delayMs));
        return this.fetchWithRetry(endpoint, options, retries - 1, delayMs * 2);
      }
      throw err;
    }
  }

  async getHealth(): Promise<HealthResponse> {
    const res = await this.fetchWithRetry('/health', { method: 'GET' }, 1, 1000);
    if (!res.ok) {
      throw new Error(`Health check returned status ${res.status}`);
    }
    return res.json();
  }

  async analyze(req: AnalyzeRequest, signal?: AbortSignal): Promise<AnalyzeResponse> {
    const res = await this.fetchWithRetry(
      '/v1/analyze',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
        signal,
      },
      2,
      2000
    );

    if (!res.ok) {
      let errorData: any = {};
      try {
        errorData = await res.json();
      } catch (e) {}

      const err: any = new Error(
        errorData?.error?.message || `Model server error (HTTP ${res.status})`
      );
      err.status = res.status;
      err.code = errorData?.error?.code;

      if (res.status === 429) {
        const retryAfter = res.headers.get('Retry-After') || '30';
        err.message = `Rate limit reached. Please wait ${retryAfter} seconds before retrying.`;
      } else if (res.status === 422 && err.code === 'unsupported_language') {
        err.message = 'VARTA currently supports English and Hindi. Support for other Indian languages is planned.';
      } else if (res.status === 503) {
        err.message = 'The model server is warming up on GPU. Please retry in a few moments.';
      }

      throw err;
    }

    return res.json();
  }

  async extract(file: File, signal?: AbortSignal): Promise<ExtractResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await this.fetchWithRetry(
      '/v1/extract',
      {
        method: 'POST',
        body: formData,
        signal,
      },
      1,
      1500
    );

    if (!res.ok) {
      throw new Error(`Document extraction failed (HTTP ${res.status})`);
    }

    return res.json();
  }
}
