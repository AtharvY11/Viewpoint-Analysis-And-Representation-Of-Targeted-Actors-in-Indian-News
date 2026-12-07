import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import DOMPurify from 'dompurify';
import { useI18n } from '@/i18n';
import { apiClient } from '@/api';
import { HealthResponse, ExtractedDocument } from '@/api/types';
import { analyzeScript } from '@/lib/scriptDetection';
import { validateUploadedFile } from '@/lib/fileValidation';
import enFixture from '@/../fixtures/augmented_en.json';
import hiFixture from '@/../fixtures/augmented_hi.json';
import { 
  FileText, 
  UploadCloud, 
  Sparkles, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  XCircle, 
  Trash2, 
  Play, 
  StopCircle, 
  RefreshCw, 
  Server, 
  Cpu, 
  Layers,
  ArrowRight,
  Check
} from 'lucide-react';

const ANALYSIS_STAGES = [
  'Reading document context...',
  'Extracting target stakeholders...',
  'Evaluating direct speech & framing opinions...',
  'Validating 5-tuple consistency & calibration rules...',
];

export const Analyze: React.FC = () => {
  const { t } = useI18n();
  const navigate = useNavigate();

  // Active Tab: paste vs upload
  const [activeTab, setActiveTab] = useState<'paste' | 'upload'>('paste');

  // Paste State
  const [text, setText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<'auto' | 'English' | 'Hindi'>('auto');

  // Upload State
  const [extractedDocs, setExtractedDocs] = useState<ExtractedDocument[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadWarnings, setUploadWarnings] = useState<string[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);

  // Analysis Execution State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0 });
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Backend Health Badge
  const [health, setHealth] = useState<HealthResponse | null>(null);

  // Poll Health every 30s
  useEffect(() => {
    let isMounted = true;
    const checkHealth = async () => {
      try {
        const res = await apiClient.getHealth();
        if (isMounted) setHealth(res);
      } catch (e) {
        if (isMounted) {
          setHealth({
            status: 'offline',
            model_version: 'Offline',
            device: 'Unavailable',
            max_input_chars: 0,
          });
        }
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Script & Linguistic Analysis
  const scriptAnalysis = analyzeScript(text);

  // File Dropzone
  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];

    setUploadError(null);
    setUploadWarnings([]);

    const validation = await validateUploadedFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || 'Invalid file.');
      return;
    }

    setIsExtracting(true);
    try {
      const res = await apiClient.extract(file);
      setExtractedDocs(res.documents);
      setSelectedDocIds(res.documents.map((d) => d.doc_id));
      setUploadWarnings(res.warnings || []);
    } catch (err: any) {
      setUploadError(err.message || 'Failed to extract text from file.');
    } finally {
      setIsExtracting(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    multiple: false,
    accept: {
      'application/json': ['.json'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/plain': ['.txt'],
    },
  });

  // Staged progress ticker during analysis
  useEffect(() => {
    if (!isAnalyzing) return;
    const interval = setInterval(() => {
      setStageIndex((prev) => (prev < ANALYSIS_STAGES.length - 1 ? prev + 1 : prev));
    }, 450);
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  // Cancel analysis
  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsAnalyzing(false);
      setStageIndex(0);
    }
  };

  // Run Analysis
  const handleAnalyze = async () => {
    setAnalysisError(null);
    abortControllerRef.current = new AbortController();
    setIsAnalyzing(true);
    setStageIndex(0);

    try {
      if (activeTab === 'paste') {
        const payloadText = text.trim();
        if (!payloadText) throw new Error('Please enter text to analyse.');
        if (scriptAnalysis.hasUnsupportedScript) {
          throw new Error(scriptAnalysis.unsupportedMessage);
        }

        const res = await apiClient.analyze(
          {
            text: payloadText,
            language: selectedLanguage,
          },
          abortControllerRef.current.signal
        );

        // Store result in sessionStorage
        const analysisId = res.request_id;
        const analysisData = {
          id: analysisId,
          title: payloadText.slice(0, 60) + (payloadText.length > 60 ? '...' : ''),
          language: res.language,
          text: payloadText,
          tuples: res.tuples,
          model_version: res.model_version,
          latency_ms: res.latency_ms,
          created_at: new Date().toISOString(),
        };

        sessionStorage.setItem(`varta_result_${analysisId}`, JSON.stringify(analysisData));
        navigate(`/results/${analysisId}`);
      } else {
        // Uploaded batch execution
        const docsToRun = extractedDocs.filter((d) => selectedDocIds.includes(d.doc_id));
        if (docsToRun.length === 0) {
          throw new Error('Please select at least one document from the extracted list.');
        }

        setBatchProgress({ current: 0, total: docsToRun.length });

        const batchResults = [];
        for (let i = 0; i < docsToRun.length; i++) {
          setBatchProgress({ current: i + 1, total: docsToRun.length });
          const doc = docsToRun[i];
          const res = await apiClient.analyze(
            { text: doc.text },
            abortControllerRef.current.signal
          );
          batchResults.push({
            ...doc,
            tuples: res.tuples,
            language: res.language,
            latency_ms: res.latency_ms,
            model_version: res.model_version,
          });
        }

        // Save first document as active result and redirect
        const first = batchResults[0];
        const analysisId = 'batch_' + Math.random().toString(36).substring(2, 9);
        sessionStorage.setItem(
          `varta_result_${analysisId}`,
          JSON.stringify({
            id: analysisId,
            title: first.title,
            language: first.language,
            text: first.text,
            tuples: first.tuples,
            ground_truth: first.ground_truth,
            model_version: first.model_version,
            latency_ms: first.latency_ms,
            created_at: new Date().toISOString(),
            is_batch: true,
            batch_count: batchResults.length,
          })
        );

        navigate(`/results/${analysisId}`);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setAnalysisError('Analysis cancelled.');
      } else {
        setAnalysisError(err.message || 'An error occurred during opinion extraction.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadSample = (lang: 'English' | 'Hindi') => {
    if (lang === 'English') {
      setText(enFixture.text);
      setSelectedLanguage('English');
    } else {
      setText(hiFixture.text);
      setSelectedLanguage('Hindi');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-olive/15 dark:border-paper/15 mb-8 gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
            Analysis Workspace
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-olive dark:text-paper mt-1">
            Analyse News Document
          </h1>
        </div>

        {/* Backend Connection Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-olive/20 dark:border-paper/20 bg-paper dark:bg-olive/60 shadow-xs text-xs">
            <Server className="w-3.5 h-3.5 text-olive/70 dark:text-paper/70" />
            <span className="font-mono font-medium">Model Server:</span>
            {health?.status === 'ok' ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                Connected ({health.device.split(' ')[0]})
              </span>
            ) : health?.status === 'degraded' ? (
              <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                Waking up...
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-red-700 dark:text-red-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Offline
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Input Mode Tabs */}
      <div className="flex items-center space-x-2 border-b border-olive/15 dark:border-paper/15 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('paste')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'paste'
              ? 'border-olive dark:border-sage text-olive dark:text-paper'
              : 'border-transparent text-olive/60 dark:text-paper/60 hover:text-olive'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Paste News Text</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'upload'
              ? 'border-olive dark:border-sage text-olive dark:text-paper'
              : 'border-transparent text-olive/60 dark:text-paper/60 hover:text-olive'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload File (.json, .pdf, .xlsx, .txt)</span>
        </button>
      </div>

      {/* TAB 1: PASTE TEXT */}
      {activeTab === 'paste' && (
        <div className="space-y-4">
          
          {/* Top Controls: Samples & Detected Language */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-paper dark:bg-olive/80 p-3 rounded-xl border border-olive/15 dark:border-paper/15">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-olive/70 dark:text-paper/70 font-semibold uppercase">
                Language:
              </span>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as any)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper-dark dark:bg-olive font-semibold text-olive dark:text-paper"
              >
                <option value="auto">Auto-Detect ({scriptAnalysis.detectedLanguage})</option>
                <option value="English">English</option>
                <option value="Hindi">हिन्दी (Hindi)</option>
              </select>

              {scriptAnalysis.charCount > 0 && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-olive/10 dark:bg-paper/10 text-olive dark:text-paper">
                  {scriptAnalysis.detectedLanguage === 'Hindi' ? 'देवनागरी लिपि' : 'Latin Script'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-olive/70 dark:text-paper/70">Load sample:</span>
              <button
                type="button"
                onClick={() => loadSample('English')}
                className="px-2.5 py-1 text-xs font-semibold rounded border border-olive/30 dark:border-paper/30 hover:bg-olive/10 transition-colors"
              >
                English Sample
              </button>
              <button
                type="button"
                onClick={() => loadSample('Hindi')}
                className="px-2.5 py-1 text-xs font-semibold rounded border border-olive/30 dark:border-paper/30 hover:bg-olive/10 transition-colors font-devanagari"
              >
                हिन्दी नमूना
              </button>
              {text && (
                <button
                  type="button"
                  onClick={() => setText('')}
                  className="px-2.5 py-1 text-xs text-red-700 dark:text-red-400 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Script Warning Banners */}
          {scriptAnalysis.hasUnsupportedScript && (
            <div className="p-4 rounded-xl bg-red-100 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <strong className="block font-semibold">Unsupported Language Script Detected</strong>
                <span>{scriptAnalysis.unsupportedMessage}</span>
              </div>
            </div>
          )}

          {scriptAnalysis.isHinglish && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{scriptAnalysis.hinglishHint}</span>
            </div>
          )}

          {scriptAnalysis.isMixed && (
            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0 text-blue-600" />
              <span>Mixed Hindi and English text detected. Both language stakeholders will be extracted.</span>
            </div>
          )}

          {/* Large Auto-Growing Textarea */}
          <div className="relative bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/25 dark:border-paper/25 shadow-olive-card overflow-hidden">
            <textarea
              rows={14}
              maxLength={20000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste English or Hindi news article passage here (up to 20,000 characters)..."
              className={`w-full p-5 text-base sm:text-lg leading-relaxed bg-transparent text-olive dark:text-paper placeholder:text-olive/40 dark:placeholder:text-paper/40 focus:outline-none resize-y min-h-[350px] ${
                scriptAnalysis.detectedLanguage === 'Hindi' ? 'font-devanagari' : ''
              }`}
              lang={scriptAnalysis.detectedLanguage === 'Hindi' ? 'hi' : 'en'}
            />

            {/* Bottom Counter Bar */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-olive/15 dark:border-paper/15 bg-paper-dark/40 dark:bg-olive text-xs font-mono text-olive/70 dark:text-paper/70">
              <div className="flex items-center gap-4">
                <span>
                  <strong>{scriptAnalysis.charCount.toLocaleString()}</strong> / 20,000 characters
                </span>
                <span>
                  ~<strong>{scriptAnalysis.approxTokens}</strong> tokens
                </span>
              </div>
              <div>
                {scriptAnalysis.charCount > 18000 && (
                  <span className="text-amber-700 dark:text-amber-400 font-semibold">
                    Approaching 20k document limit
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: UPLOAD FILE */}
      {activeTab === 'upload' && (
        <div className="space-y-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-[14px] p-10 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-olive dark:border-sage bg-sage/20'
                : 'border-olive/30 dark:border-paper/30 bg-paper dark:bg-olive/80 hover:bg-olive/5'
            }`}
          >
            <input {...getInputProps()} />
            <UploadCloud className="w-12 h-12 text-olive dark:text-sage mx-auto mb-4" />
            <h3 className="text-lg font-serif font-bold text-olive dark:text-paper">
              Drag & Drop News Document (.json, .pdf, .xlsx, .txt)
            </h3>
            <p className="text-xs text-olive/70 dark:text-paper/70 mt-1 max-w-md mx-auto">
              Maximum file size: 10 MB. Validates MIME type, extension, and binary magic bytes.
            </p>
            <div className="mt-4 inline-block px-4 py-2 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg text-xs font-semibold shadow-xs">
              Select File from Computer
            </div>
          </div>

          {uploadError && (
            <div className="p-4 rounded-xl bg-red-100 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 text-xs flex items-center gap-2">
              <XCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{uploadError}</span>
            </div>
          )}

          {uploadWarnings.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs space-y-1">
              {uploadWarnings.map((w, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Extracted Documents Preview Table */}
          {extractedDocs.length > 0 && (
            <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-5 shadow-olive-card">
              <div className="flex items-center justify-between pb-3 border-b border-olive/15 dark:border-paper/15 mb-4">
                <div>
                  <h4 className="font-serif font-bold text-base text-olive dark:text-paper">
                    Documents Found ({extractedDocs.length})
                  </h4>
                  <p className="text-xs text-olive/70 dark:text-paper/70">
                    Select the documents to include in batch opinion extraction (max 50).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedDocIds.length === extractedDocs.length) setSelectedDocIds([]);
                    else setSelectedDocIds(extractedDocs.map((d) => d.doc_id));
                  }}
                  className="text-xs underline text-olive dark:text-paper font-semibold"
                >
                  {selectedDocIds.length === extractedDocs.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {extractedDocs.map((doc) => {
                  const isChecked = selectedDocIds.includes(doc.doc_id);
                  return (
                    <div
                      key={doc.doc_id}
                      onClick={() => {
                        if (isChecked) setSelectedDocIds(selectedDocIds.filter((id) => id !== doc.doc_id));
                        else setSelectedDocIds([...selectedDocIds, doc.doc_id]);
                      }}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isChecked
                          ? 'border-olive dark:border-sage bg-olive/5 dark:bg-paper/10'
                          : 'border-olive/15 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            readOnly
                            className="rounded border-olive/30 text-olive focus:ring-olive w-4 h-4"
                          />
                          <span className="font-bold text-sm text-olive dark:text-paper font-serif">{doc.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-olive/60 dark:text-paper/60">{doc.doc_id}</span>
                      </div>
                      <p
                        className="text-xs text-olive/80 dark:text-paper/80 line-clamp-2 pl-6"
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(doc.text.slice(0, 300)),
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Analysis Error Notification */}
      {analysisError && (
        <div className="mt-6 p-4 rounded-xl bg-red-100 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{analysisError}</span>
          </div>
          <button
            type="button"
            onClick={handleAnalyze}
            className="px-3 py-1 bg-red-800 text-white rounded font-semibold text-xs hover:bg-red-900 flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            Retry
          </button>
        </div>
      )}

      {/* Execution Control Section */}
      <div className="mt-8 pt-6 border-t border-olive/15 dark:border-paper/15 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Progress Display */}
        {isAnalyzing ? (
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-5 h-5 border-2 border-olive border-t-transparent dark:border-sage dark:border-t-transparent rounded-full animate-spin shrink-0" />
            <div>
              <div className="text-xs font-semibold text-olive dark:text-paper">
                {ANALYSIS_STAGES[stageIndex]}
              </div>
              {batchProgress.total > 1 && (
                <div className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                  Processing document {batchProgress.current} of {batchProgress.total}...
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-xs text-olive/60 dark:text-paper/60 font-mono">
            {activeTab === 'paste'
              ? 'Ready to extract 5-tuples from text'
              : `${selectedDocIds.length} document(s) queued for batch extraction`}
          </div>
        )}

        {/* Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          {isAnalyzing ? (
            <button
              type="button"
              onClick={handleCancel}
              className="px-5 py-3 rounded-xl border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 font-semibold text-sm hover:bg-red-50 flex items-center gap-2"
            >
              <StopCircle className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={
                scriptAnalysis.hasUnsupportedScript ||
                (activeTab === 'paste' && text.trim().length === 0) ||
                (activeTab === 'upload' && selectedDocIds.length === 0)
              }
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-olive text-paper dark:bg-sage dark:text-olive font-bold text-sm shadow-olive-soft hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <span>Analyse Document</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

    </div>
  );
};
