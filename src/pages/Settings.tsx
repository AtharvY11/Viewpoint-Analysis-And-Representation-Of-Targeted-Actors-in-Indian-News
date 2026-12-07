import React, { useState, useEffect } from 'react';
import { useI18n } from '@/i18n';
import { useThemeStore } from '@/store/themeStore';
import { apiClient } from '@/api';
import { HealthResponse } from '@/api/types';
import { 
  Settings as SettingsIcon, 
  Moon, 
  Sun, 
  Languages, 
  Server, 
  Database, 
  Zap, 
  Check, 
  X, 
  AlertCircle,
  Eye,
  RefreshCw,
  Terminal
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { lang, setLang } = useI18n();
  const { theme, setTheme } = useThemeStore();

  const [saveHistory, setSaveHistory] = useState(
    localStorage.getItem('varta_save_history') !== 'false'
  );
  const [defaultView, setDefaultView] = useState(
    localStorage.getItem('varta_default_view') || 'both'
  );

  // Developer Section State
  const [backendUrl, setBackendUrl] = useState(
    localStorage.getItem('varta_api_base_url') || ''
  );
  const [apiKey, setApiKey] = useState(
    localStorage.getItem('varta_api_key') || ''
  );
  const [isMockMode, setIsMockMode] = useState(apiClient.getIsMock());
  const [testResult, setTestResult] = useState<{
    success: boolean;
    data?: HealthResponse;
    error?: string;
    latencyMs?: number;
  } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const handleSaveSettings = () => {
    localStorage.setItem('varta_save_history', saveHistory ? 'true' : 'false');
    localStorage.setItem('varta_default_view', defaultView);
    apiClient.setBaseUrl(backendUrl, apiKey);
    apiClient.setMockMode(isMockMode);
    alert('Settings successfully saved.');
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const start = performance.now();

    try {
      // Temporarily set base URL for test
      apiClient.setBaseUrl(backendUrl, apiKey);
      apiClient.setMockMode(isMockMode);
      const res = await apiClient.getHealth();
      const latency = Math.round(performance.now() - start);
      setTestResult({
        success: res.status === 'ok',
        data: res,
        latencyMs: latency,
      });
    } catch (err: any) {
      setTestResult({
        success: false,
        error: err.message || 'Connection failed to respond.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header */}
      <div className="pb-6 border-b border-olive/15 dark:border-paper/15 mb-8">
        <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
          Preferences & Environment
        </span>
        <h1 className="text-3xl font-serif font-black text-olive dark:text-paper mt-1">
          Settings
        </h1>
      </div>

      <div className="space-y-8">
        
        {/* Section 1: Appearance & Localization */}
        <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft space-y-6">
          <h3 className="font-serif font-bold text-lg text-olive dark:text-paper pb-2 border-b border-olive/15">
            Interface & Reading Experience
          </h3>

          {/* Theme Selector */}
          <div className="flex items-center justify-between">
            <div>
              <span className="font-semibold text-xs block">Theme</span>
              <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                Switch between Soft White paper and Deep Olive contrast
              </span>
            </div>
            <div className="flex bg-paper-dark dark:bg-olive/60 p-1 rounded-xl border border-olive/20">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  theme === 'light'
                    ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                    : 'text-olive/70 dark:text-paper/70'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light (Paper)</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  theme === 'dark'
                    ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                    : 'text-olive/70 dark:text-paper/70'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark (Olive)</span>
              </button>
            </div>
          </div>

          {/* UI Language Selector */}
          <div className="flex items-center justify-between border-t border-olive/10 pt-4">
            <div>
              <span className="font-semibold text-xs block">UI Language</span>
              <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                Primary editorial navigation language (English / हिन्दी)
              </span>
            </div>
            <div className="flex bg-paper-dark dark:bg-olive/60 p-1 rounded-xl border border-olive/20">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  lang === 'en'
                    ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                    : 'text-olive/70 dark:text-paper/70'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold font-devanagari transition-all ${
                  lang === 'hi'
                    ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                    : 'text-olive/70 dark:text-paper/70'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>

          {/* Default Analytics View */}
          <div className="flex items-center justify-between border-t border-olive/10 pt-4">
            <div>
              <span className="font-semibold text-xs block">Default Analytics View</span>
              <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                Default perspective when opening document statistics
              </span>
            </div>
            <select
              value={defaultView}
              onChange={(e) => setDefaultView(e.target.value)}
              className="text-xs px-3 py-1.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-olive dark:text-paper font-semibold"
            >
              <option value="both">Both (Visual + Text Twin)</option>
              <option value="visual">Visual Charts Only</option>
              <option value="text">Text Twin Only</option>
            </select>
          </div>

          {/* Save to History Toggle */}
          <div className="flex items-center justify-between border-t border-olive/10 pt-4">
            <div>
              <span className="font-semibold text-xs block">Save Analyses to History</span>
              <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                Store documents and extracted tuples under your private RLS database account
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={saveHistory}
                onChange={(e) => setSaveHistory(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-olive/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-olive dark:peer-checked:bg-sage"></div>
            </label>
          </div>
        </div>

        {/* Section 2: DEVELOPER & GOOGLE COLAB MODEL SERVER SECTION */}
        <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/25 dark:border-paper/25 shadow-olive-soft space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-olive/15">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-olive dark:text-sage" />
              <h3 className="font-serif font-bold text-lg text-olive dark:text-paper">
                Developer & Model Server Configuration
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-olive/10 dark:bg-paper/10 text-olive font-bold uppercase">
              Colab Ngrok Tunnel
            </span>
          </div>

          <p className="text-xs text-olive/75 dark:text-paper/75 leading-relaxed">
            Configure the live model server endpoint. When using Google Colab, paste your active <code className="font-mono bg-paper-dark dark:bg-olive px-1 rounded">ngrok</code> or tunnel URL here. All requests automatically send the required <code className="font-mono">ngrok-skip-browser-warning: 1</code> header.
          </p>

          {/* Mock Mode Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-paper-dark dark:bg-olive/60 border border-olive/20">
            <div>
              <span className="font-semibold text-xs block">Mock Adapter Mode</span>
              <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                Simulate latency (600–1800ms) and use augmented English/Hindi fixtures without GPU
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isMockMode}
                onChange={(e) => setIsMockMode(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-olive/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-olive dark:peer-checked:bg-sage"></div>
            </label>
          </div>

          {/* URL & Key Inputs */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold font-mono uppercase text-olive/80 dark:text-paper/80 mb-1">
                Backend Base URL
              </label>
              <input
                type="url"
                value={backendUrl}
                onChange={(e) => setBackendUrl(e.target.value)}
                placeholder="https://xxxx-xx-xx.ngrok-free.app or http://localhost:8000"
                className="w-full px-3.5 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold font-mono uppercase text-olive/80 dark:text-paper/80 mb-1">
                API Key (X-API-Key Header)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="varta_live_secret_key"
                className="w-full px-3.5 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-xs font-mono"
              />
            </div>
          </div>

          {/* Test Connection Button & Status Badge */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              disabled={isTesting}
              onClick={handleTestConnection}
              className="px-5 py-2.5 rounded-lg border border-olive/30 dark:border-paper/30 text-olive dark:text-paper hover:bg-olive/5 text-xs font-bold flex items-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Pinging Server...' : 'Test Connection (GET /health)'}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveSettings}
              className="px-6 py-2.5 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg text-xs font-bold shadow-xs hover:opacity-90"
            >
              Save Preferences
            </button>
          </div>

          {/* Test Result Display */}
          {testResult && (
            <div
              className={`p-4 rounded-xl text-xs border ${
                testResult.success
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold mb-1">
                {testResult.success ? <Check className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
                <span>
                  {testResult.success
                    ? `Connected Successfully (${testResult.latencyMs} ms)`
                    : 'Connection Failed'}
                </span>
              </div>
              {testResult.success && testResult.data && (
                <div className="font-mono text-[11px] space-y-0.5 mt-2 pt-2 border-t border-emerald-200 dark:border-emerald-800">
                  <div>Status: {testResult.data.status}</div>
                  <div>Model Version: {testResult.data.model_version}</div>
                  <div>Device: {testResult.data.device}</div>
                  <div>Max Input: {testResult.data.max_input_chars.toLocaleString()} chars</div>
                </div>
              )}
              {!testResult.success && testResult.error && (
                <div className="mt-1 font-mono text-[11px]">{testResult.error}</div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
