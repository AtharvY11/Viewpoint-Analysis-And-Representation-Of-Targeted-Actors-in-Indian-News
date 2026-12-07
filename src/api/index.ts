import { MockAdapter } from './mockAdapter';
import { HttpAdapter } from './httpAdapter';
import { HealthResponse, ExtractResponse, AnalyzeResponse, AnalyzeRequest } from './types';

class ApiClient {
  private mockAdapter: MockAdapter;
  private httpAdapter: HttpAdapter | null = null;
  private isMockMode: boolean = true;

  constructor() {
    this.mockAdapter = new MockAdapter();
    this.loadConfig();
  }

  public loadConfig() {
    const savedBaseUrl = localStorage.getItem('varta_api_base_url') || import.meta.env.VITE_API_BASE_URL;
    const savedApiKey = localStorage.getItem('varta_api_key') || import.meta.env.VITE_API_KEY || '';
    const forceMock = localStorage.getItem('varta_force_mock');

    if (savedBaseUrl && forceMock !== 'true') {
      this.httpAdapter = new HttpAdapter(savedBaseUrl, savedApiKey);
      this.isMockMode = false;
    } else {
      this.isMockMode = true;
    }
  }

  public setMockMode(enabled: boolean) {
    this.isMockMode = enabled;
    localStorage.setItem('varta_force_mock', enabled ? 'true' : 'false');
    this.loadConfig();
  }

  public setBaseUrl(url: string, apiKey?: string) {
    localStorage.setItem('varta_api_base_url', url);
    if (apiKey !== undefined) {
      localStorage.setItem('varta_api_key', apiKey);
    }
    this.loadConfig();
  }

  public getIsMock(): boolean {
    return this.isMockMode;
  }

  async getHealth(): Promise<HealthResponse> {
    if (this.isMockMode || !this.httpAdapter) {
      return this.mockAdapter.getHealth();
    }
    try {
      return await this.httpAdapter.getHealth();
    } catch (e) {
      // Fallback
      return {
        status: 'offline',
        model_version: 'Unknown',
        device: 'None',
        max_input_chars: 0,
      };
    }
  }

  async analyze(req: AnalyzeRequest, signal?: AbortSignal): Promise<AnalyzeResponse> {
    if (this.isMockMode || !this.httpAdapter) {
      return this.mockAdapter.analyze(req, signal);
    }
    return this.httpAdapter.analyze(req, signal);
  }

  async extract(file: File, signal?: AbortSignal): Promise<ExtractResponse> {
    if (this.isMockMode || !this.httpAdapter) {
      return this.mockAdapter.extract(file, signal);
    }
    return this.httpAdapter.extract(file, signal);
  }
}

export const apiClient = new ApiClient();
