import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { useLensStore } from '@/store/lensStore';
import { VartaTuple, Polarity, Intensity, AnalysisResult } from '@/types';
import { PolarityBadge } from '@/components/ui/PolarityBadge';
import { IntensityMeter } from '@/components/ui/IntensityMeter';
import { findSpanOffset, normalizeNfc } from '@/lib/spans';
import { validateTuple, normaliseTuple } from '@/lib/validation';
import enFixture from '@/../fixtures/augmented_en.json';
import hiFixture from '@/../fixtures/augmented_hi.json';
import { 
  BarChart2, 
  Download, 
  Copy, 
  Check, 
  Edit3, 
  Eye, 
  AlertTriangle, 
  FileCheck, 
  Share2, 
  ArrowLeft,
  SlidersHorizontal,
  Bookmark
} from 'lucide-react';

export const Results: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const { activeEntity, setActiveEntity, clearLens } = useLensStore();

  const [data, setData] = useState<AnalysisResult | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTuples, setEditedTuples] = useState<VartaTuple[]>([]);
  const [showGroundTruthDiff, setShowGroundTruthDiff] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load data from sessionStorage or fallback to fixture
  useEffect(() => {
    if (!id) return;
    const stored = sessionStorage.getItem(`varta_result_${id}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setData(parsed);
        setEditedTuples(parsed.tuples);
        return;
      } catch (e) {}
    }

    // Default demo fallback based on ID or English fixture
    const fallback = id.includes('hi') ? hiFixture : enFixture;
    const resultObj: AnalysisResult = {
      id: id || fallback.doc_id,
      title: fallback.title,
      language: fallback.language as any,
      text: fallback.text,
      tuples: fallback.tuples as unknown as VartaTuple[],
      model_version: fallback.model_version,
      latency_ms: fallback.latency_ms,
      created_at: new Date().toISOString(),
      ground_truth: fallback.tuples as unknown as VartaTuple[],
    };
    setData(resultObj);
    setEditedTuples(resultObj.tuples);
  }, [id]);

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center text-olive dark:text-paper">
        <h2 className="text-xl font-serif font-bold">Loading Analysis Record...</h2>
      </div>
    );
  }

  const isHindi = data.language === 'Hindi';
  const currentTuples = isEditing ? editedTuples : data.tuples;

  // Check if an item is focused by the Entity Lens
  const isFocused = (entityName: string) => {
    if (!activeEntity) return true;
    return activeEntity === entityName;
  };

  // Render document text with interactive Entity Lens highlights
  const renderHighlightedDocument = () => {
    const text = data.text;
    if (!text) return null;

    interface TextSpan {
      start: number;
      end: number;
      type: 'entity' | 'opinion_by' | 'opinion_on';
      entity: string;
      text: string;
    }

    const spans: TextSpan[] = [];

    currentTuples.forEach((tuple) => {
      // 1. Entity mention span
      const entOffset = findSpanOffset(text, tuple.target_entity);
      if (entOffset) {
        spans.push({
          start: entOffset.start,
          end: entOffset.end,
          type: 'entity',
          entity: tuple.target_entity,
          text: text.slice(entOffset.start, entOffset.end),
        });
      }

      // 2. Opinion By span
      if (tuple.opinion_by_target_entity) {
        const byOffset = findSpanOffset(text, tuple.opinion_by_target_entity);
        if (byOffset) {
          spans.push({
            start: byOffset.start,
            end: byOffset.end,
            type: 'opinion_by',
            entity: tuple.target_entity,
            text: text.slice(byOffset.start, byOffset.end),
          });
        }
      }

      // 3. Opinion On span
      if (tuple.opinion_on_target_entity) {
        const onOffset = findSpanOffset(text, tuple.opinion_on_target_entity);
        if (onOffset) {
          spans.push({
            start: onOffset.start,
            end: onOffset.end,
            type: 'opinion_on',
            entity: tuple.target_entity,
            text: text.slice(onOffset.start, onOffset.end),
          });
        }
      }
    });

    if (spans.length === 0) {
      return <span>{text}</span>;
    }

    // Sort spans by start offset
    spans.sort((a, b) => a.start - b.start);

    // Filter overlapping spans
    const nonOverlapping: TextSpan[] = [];
    let lastEnd = 0;
    for (const span of spans) {
      if (span.start >= lastEnd) {
        nonOverlapping.push(span);
        lastEnd = span.end;
      }
    }

    const elements: React.ReactNode[] = [];
    let cursor = 0;

    nonOverlapping.forEach((span, idx) => {
      if (span.start > cursor) {
        const plainSlice = text.slice(cursor, span.start);
        elements.push(
          <span
            key={`plain-${cursor}`}
            className={`transition-opacity duration-300 ${
              activeEntity ? 'opacity-40' : 'opacity-100'
            }`}
          >
            {plainSlice}
          </span>
        );
      }

      const isCurrentEntity = activeEntity === span.entity;
      const isLensActive = Boolean(activeEntity);

      let spanClass = 'cursor-pointer transition-all duration-200 ';
      if (span.type === 'entity') {
        spanClass += isCurrentEntity
          ? 'font-bold bg-olive/15 dark:bg-sage/20 px-1 py-0.5 rounded underline decoration-olive dark:decoration-sage underline-offset-4 ring-2 ring-olive/30 opacity-100'
          : isLensActive
          ? 'font-semibold opacity-30'
          : 'font-semibold underline decoration-olive/30 dark:decoration-paper/30 underline-offset-4 hover:bg-olive/10 rounded px-0.5';
      } else if (span.type === 'opinion_by') {
        spanClass += isCurrentEntity
          ? 'border-b-2 border-olive dark:border-sage bg-olive/5 dark:bg-sage/10 px-0.5 py-0.5 rounded opacity-100 font-medium'
          : isLensActive
          ? 'opacity-25'
          : 'border-b border-olive/40 hover:bg-olive/5';
      } else if (span.type === 'opinion_on') {
        spanClass += isCurrentEntity
          ? 'bg-sage/50 dark:bg-sage/30 px-1 py-0.5 rounded opacity-100 ring-2 ring-sage font-medium text-olive dark:text-paper'
          : isLensActive
          ? 'opacity-25'
          : 'bg-sage/20 hover:bg-sage/35 rounded px-0.5';
      }

      elements.push(
        <span
          key={`span-${idx}`}
          onMouseEnter={() => !isEditing && setActiveEntity(span.entity)}
          onMouseLeave={() => !isEditing && clearLens()}
          className={spanClass}
          title={`${span.type === 'entity' ? 'Entity' : span.type === 'opinion_by' ? 'Says' : 'Framed As'}: ${span.entity}`}
        >
          {text.slice(span.start, span.end)}
        </span>
      );

      cursor = span.end;
    });

    if (cursor < text.length) {
      elements.push(
        <span
          key="plain-tail"
          className={`transition-opacity duration-300 ${
            activeEntity ? 'opacity-40' : 'opacity-100'
          }`}
        >
          {text.slice(cursor)}
        </span>
      );
    }

    return elements;
  };

  // Copy JSON to clipboard
  const handleCopyJson = () => {
    const formatted = JSON.stringify(currentTuples, null, 2);
    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Export JSON file
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(currentTuples, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `varta_tuples_${data.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export CSV file
  const handleExportCsv = () => {
    const headers = [
      'target_entity',
      'opinion_by_target_entity',
      'opinion_on_target_entity',
      'polarity_towards_target_entity',
      'intensity',
      'needs_review',
    ];
    const rows = currentTuples.map((t) => [
      `"${(t.target_entity || '').replace(/"/g, '""')}"`,
      `"${(t.opinion_by_target_entity || '').replace(/"/g, '""')}"`,
      `"${(t.opinion_on_target_entity || '').replace(/"/g, '""')}"`,
      `"${t.polarity_towards_target_entity || ''}"`,
      `"${t.intensity || ''}"`,
      t.needs_review ? 'true' : 'false',
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `varta_analysis_${data.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Handle live edit changes
  const updateTupleField = (index: number, field: keyof VartaTuple, val: any) => {
    const updated = [...editedTuples];
    const current = { ...updated[index], [field]: val };

    // Enforce §1 rule: if opinion_on is empty, polarity and intensity must be null
    if (field === 'opinion_on_target_entity' && val.trim() === '') {
      current.polarity_towards_target_entity = null;
      current.intensity = null;
    }

    const normalised = normaliseTuple(current);
    const valResult = validateTuple(normalised);
    normalised.needs_review = !valResult.valid;

    updated[index] = normalised;
    setEditedTuples(updated);
  };

  const handleSaveEdits = () => {
    setIsEditing(false);
    const updatedData = { ...data, tuples: editedTuples };
    setData(updatedData);
    sessionStorage.setItem(`varta_result_${data.id}`, JSON.stringify(updatedData));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Top Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-6 border-b border-olive/15 dark:border-paper/15 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to="/analyze"
              className="text-xs font-mono text-olive/70 dark:text-paper/70 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Analysis
            </Link>
            <span className="text-olive/40">•</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-olive/10 dark:bg-paper/10 font-bold">
              {data.language} ({data.model_version})
            </span>
            <span className="text-xs font-mono text-olive/60 dark:text-paper/60">
              {data.latency_ms} ms latency
            </span>
          </div>
          <h1 className={`text-2xl sm:text-3xl font-serif font-black text-olive dark:text-paper ${isHindi ? 'font-devanagari' : ''}`}>
            {data.title}
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {data.ground_truth && (
            <button
              type="button"
              onClick={() => setShowGroundTruthDiff(!showGroundTruthDiff)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                showGroundTruthDiff
                  ? 'bg-olive text-paper dark:bg-sage dark:text-olive border-transparent'
                  : 'border-olive/30 dark:border-paper/30 text-olive dark:text-paper'
              }`}
            >
              {showGroundTruthDiff ? 'Hide Ground Truth' : 'Compare Ground Truth'}
            </button>
          )}

          <button
            type="button"
            onClick={() => (isEditing ? handleSaveEdits() : setIsEditing(true))}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              isEditing
                ? 'bg-sage text-olive border-transparent font-bold'
                : 'border-olive/30 dark:border-paper/30 text-olive dark:text-paper hover:bg-olive/5'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? 'Save Reviewed Tuples' : 'Edit Mode'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyJson}
            className="px-3 py-2 rounded-lg border border-olive/30 dark:border-paper/30 text-olive dark:text-paper hover:bg-olive/5 text-xs font-medium flex items-center gap-1.5"
            title="Copy 5-tuple JSON array"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-sage" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="px-3 py-2 rounded-lg border border-olive/30 dark:border-paper/30 text-olive dark:text-paper hover:bg-olive/5 text-xs font-medium flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-lg border border-olive/30 dark:border-paper/30 text-olive dark:text-paper hover:bg-olive/5 text-xs font-medium flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <Link
            to={`/statistics/${data.id}`}
            className="px-4 py-2 rounded-lg bg-olive text-paper dark:bg-sage dark:text-olive text-xs font-bold shadow-xs hover:opacity-95 flex items-center gap-1.5"
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Open Statistics</span>
          </Link>
        </div>
      </div>

      {/* Ground Truth Comparison Banner */}
      {showGroundTruthDiff && data.ground_truth && (
        <div className="mb-8 p-4 rounded-xl bg-sage/20 border border-sage/40 text-xs text-olive dark:text-paper flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-olive dark:text-sage" />
            <span>
              Ground Truth Comparison active: <strong>{data.ground_truth.length} gold annotations</strong> loaded. Predictions matched by token-overlap F1 ≥ 0.5.
            </span>
          </div>
          <Link to={`/statistics/${data.id}`} className="underline font-bold">
            View F1 Metrics & MAE in Statistics →
          </Link>
        </div>
      )}

      {/* TWO-COLUMN EDITORIAL BOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: THE CLIPPING */}
        <div className="lg:col-span-7 bg-paper dark:bg-olive/90 rounded-[14px] p-6 sm:p-8 border border-olive/20 dark:border-paper/20 shadow-olive-soft">
          <div className="flex items-center justify-between pb-4 border-b border-olive/15 dark:border-paper/15 mb-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-olive/70 dark:text-paper/70 font-bold">
              <span>The Source Clipping</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-olive/60 dark:text-paper/60 font-mono">
              <Eye className="w-3.5 h-3.5" />
              <span>Entity Lens Active</span>
            </div>
          </div>

          {/* Render Text with Highlights */}
          <div
            className={`text-base sm:text-lg leading-relaxed text-olive dark:text-paper ${
              isHindi ? 'font-devanagari' : ''
            }`}
            lang={isHindi ? 'hi' : 'en'}
          >
            {renderHighlightedDocument()}
          </div>

          {/* Clipping Highlight Guide */}
          <div className="mt-8 pt-4 border-t border-olive/15 dark:border-paper/15 flex flex-wrap items-center gap-4 text-xs text-olive/75 dark:text-paper/75">
            <span className="font-semibold text-olive dark:text-paper">Visual Signals:</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-5 h-0.5 bg-olive dark:bg-sage inline-block border-b-2 border-olive dark:border-sage" />
              <span>Opinion <strong>By</strong> (Says)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-3 bg-sage/50 rounded inline-block" />
              <span>Opinion <strong>On</strong> (Framed As)</span>
            </span>
            {activeEntity && (
              <button
                type="button"
                onClick={clearLens}
                className="ml-auto text-xs underline font-semibold text-olive dark:text-sage"
              >
                Clear Spotlight
              </button>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: STAKEHOLDER CARDS */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <h3 className="font-serif font-bold text-base text-olive dark:text-paper">
              Stakeholders ({currentTuples.length})
            </h3>
            {isEditing && (
              <span className="text-xs font-mono text-sage font-bold uppercase">
                Live Edit Mode
              </span>
            )}
          </div>

          <div className="space-y-4">
            {currentTuples.map((tuple, idx) => {
              const focused = isFocused(tuple.target_entity);

              // Check if span is in text
              const byInText = tuple.opinion_by_target_entity
                ? findSpanOffset(data.text, tuple.opinion_by_target_entity)
                : null;
              const onInText = tuple.opinion_on_target_entity
                ? findSpanOffset(data.text, tuple.opinion_on_target_entity)
                : null;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => !isEditing && setActiveEntity(tuple.target_entity)}
                  onMouseLeave={() => !isEditing && clearLens()}
                  className={`p-5 rounded-[14px] border transition-all duration-300 ${
                    focused
                      ? 'bg-paper dark:bg-olive/95 border-olive/30 dark:border-paper/30 shadow-olive-card ring-2 ring-olive/20 dark:ring-sage/40 scale-[1.01]'
                      : 'bg-paper/40 dark:bg-olive/40 border-olive/10 dark:border-paper/10 opacity-25'
                  }`}
                >
                  {/* Entity Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1">
                      {isEditing ? (
                        <input
                          type="text"
                          value={tuple.target_entity}
                          onChange={(e) => updateTupleField(idx, 'target_entity', e.target.value)}
                          className="w-full text-base font-serif font-bold px-2 py-1 rounded border border-olive/30 bg-paper-dark"
                        />
                      ) : (
                        <h4 className={`font-serif font-bold text-lg text-olive dark:text-paper ${isHindi ? 'font-devanagari' : ''}`}>
                          {tuple.target_entity}
                        </h4>
                      )}

                      <div className="flex items-center gap-2 mt-1.5">
                        {isEditing ? (
                          <div className="flex items-center gap-2 text-xs">
                            <select
                              value={tuple.polarity_towards_target_entity || ''}
                              disabled={!tuple.opinion_on_target_entity}
                              onChange={(e) => updateTupleField(idx, 'polarity_towards_target_entity', e.target.value || null)}
                              className="px-2 py-1 rounded border border-olive/30 text-xs bg-paper-dark font-semibold"
                            >
                              <option value="">Null (No opinion)</option>
                              <option value="Positive">Positive</option>
                              <option value="Negative">Negative</option>
                              <option value="Factual">Factual</option>
                            </select>

                            <select
                              value={tuple.intensity || ''}
                              disabled={!tuple.opinion_on_target_entity}
                              onChange={(e) => updateTupleField(idx, 'intensity', e.target.value || null)}
                              className="px-2 py-1 rounded border border-olive/30 text-xs bg-paper-dark font-semibold"
                            >
                              <option value="">Null</option>
                              <option value="Low">Low (1)</option>
                              <option value="Medium">Medium (2)</option>
                              <option value="High">High (3)</option>
                            </select>
                          </div>
                        ) : (
                          <>
                            <PolarityBadge polarity={tuple.polarity_towards_target_entity} size="sm" />
                            <IntensityMeter intensity={tuple.intensity} size="sm" />
                          </>
                        )}
                      </div>
                    </div>

                    {tuple.needs_review && (
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 font-bold shrink-0">
                        Needs Review
                      </span>
                    )}
                  </div>

                  {/* SAYS (Opinion By) */}
                  <div className="mt-3 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-olive/80 dark:text-paper/80 uppercase text-[10px] tracking-wider font-mono">
                        Says (Opinion By):
                      </span>
                      {!isEditing && tuple.opinion_by_target_entity && !byInText && (
                        <span className="text-[10px] font-mono text-olive/60 dark:text-paper/60 italic">
                          (paraphrased)
                        </span>
                      )}
                    </div>
                    {isEditing ? (
                      <textarea
                        rows={2}
                        value={tuple.opinion_by_target_entity}
                        onChange={(e) => updateTupleField(idx, 'opinion_by_target_entity', e.target.value)}
                        className="w-full text-xs p-2 rounded border border-olive/30 bg-paper-dark"
                      />
                    ) : tuple.opinion_by_target_entity ? (
                      <p className={`text-olive dark:text-paper/90 italic pl-2.5 border-l-2 border-olive dark:border-sage leading-relaxed ${isHindi ? 'font-devanagari' : ''}`}>
                        "{tuple.opinion_by_target_entity}"
                      </p>
                    ) : (
                      <p className="text-olive/50 dark:text-paper/50 italic pl-2.5">None quoted</p>
                    )}
                  </div>

                  {/* FRAMED AS (Opinion On) */}
                  <div className="mt-3 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-olive/80 dark:text-paper/80 uppercase text-[10px] tracking-wider font-mono">
                        Framed As (Opinion On):
                      </span>
                      {!isEditing && tuple.opinion_on_target_entity && !onInText && (
                        <span className="text-[10px] font-mono text-olive/60 dark:text-paper/60 italic">
                          (paraphrased)
                        </span>
                      )}
                    </div>
                    {isEditing ? (
                      <textarea
                        rows={2}
                        value={tuple.opinion_on_target_entity}
                        onChange={(e) => updateTupleField(idx, 'opinion_on_target_entity', e.target.value)}
                        placeholder="Leave empty for null framing..."
                        className="w-full text-xs p-2 rounded border border-olive/30 bg-paper-dark"
                      />
                    ) : tuple.opinion_on_target_entity ? (
                      <p className={`text-olive dark:text-paper/90 pl-2.5 border-l-2 border-sage font-medium leading-relaxed ${isHindi ? 'font-devanagari' : ''}`}>
                        "{tuple.opinion_on_target_entity}"
                      </p>
                    ) : (
                      <div className="p-2 rounded bg-paper-dark/60 dark:bg-olive/60 text-[11px] text-olive/60 dark:text-paper/60 italic">
                        No opinion expressed toward this entity.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};
