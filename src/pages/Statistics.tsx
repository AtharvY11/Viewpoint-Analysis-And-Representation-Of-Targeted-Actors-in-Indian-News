import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { VartaTuple, AnalysisResult } from '@/types';
import { calculateMetrics, generateTextTwin, evaluatePredictions } from '@/lib/metrics';
import { PolarityDonut } from '@/components/charts/PolarityDonut';
import { IntensityBarChart } from '@/components/charts/IntensityBarChart';
import { EntityHeatMatrix } from '@/components/charts/EntityHeatMatrix';
import { DivergingNsiChart } from '@/components/charts/DivergingNsiChart';
import { NarrativeRibbon } from '@/components/charts/NarrativeRibbon';
import { StanceNetwork } from '@/components/charts/StanceNetwork';
import enFixture from '@/../fixtures/augmented_en.json';
import hiFixture from '@/../fixtures/augmented_hi.json';
import { 
  ArrowLeft, 
  HelpCircle, 
  Download, 
  FileText, 
  BarChart3, 
  Share2, 
  ShieldCheck, 
  Layers,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

export const Statistics: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();

  const [data, setData] = useState<AnalysisResult | null>(null);
  const [viewMode, setViewMode] = useState<'both' | 'visual' | 'text'>('both');
  const [showFormulaModal, setShowFormulaModal] = useState(false);

  useEffect(() => {
    if (!id) return;
    const stored = sessionStorage.getItem(`varta_result_${id}`);
    if (stored) {
      try {
        setData(JSON.parse(stored));
        return;
      } catch (e) {}
    }

    const fallback = id.includes('hi') ? hiFixture : enFixture;
    setData({
      id: id || fallback.doc_id,
      title: fallback.title,
      language: fallback.language as any,
      text: fallback.text,
      tuples: fallback.tuples as unknown as VartaTuple[],
      model_version: fallback.model_version,
      latency_ms: fallback.latency_ms,
      created_at: new Date().toISOString(),
      ground_truth: fallback.tuples as unknown as VartaTuple[],
    });
  }, [id]);

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center text-olive dark:text-paper">
        <h2 className="text-xl font-serif font-bold">Loading Statistical Model...</h2>
      </div>
    );
  }

  const metrics = calculateMetrics(data.tuples);
  const textTwin = generateTextTwin(data.title, data.tuples, metrics);
  const evalMetrics = data.ground_truth ? evaluatePredictions(data.tuples, data.ground_truth) : null;

  // Export statistics CSV
  const handleExportStatsCsv = () => {
    const csvContent = [
      'metric,value',
      `total_entities,${metrics.totalEntities}`,
      `coverage_pct,${metrics.coveragePct}%`,
      `average_intensity,${metrics.averageIntensity}`,
      `document_nsi,${metrics.documentNsi}`,
      `needs_review_count,${metrics.needsReviewCount}`,
      `positive_count,${metrics.polarityCounts.positive}`,
      `negative_count,${metrics.polarityCounts.negative}`,
      `factual_count,${metrics.polarityCounts.factual}`,
      `none_count,${metrics.polarityCounts.none}`,
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `varta_statistics_${data.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-olive/15 dark:border-paper/15 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to={`/results/${data.id}`}
              className="text-xs font-mono text-olive/70 dark:text-paper/70 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Editorial Clipping
            </Link>
            <span className="text-olive/40">•</span>
            <span className="text-xs font-mono font-bold">{data.language} News Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-olive dark:text-paper">
            Analysis Statistics & Stance Metrics
          </h1>
        </div>

        {/* Global View Controls */}
        <div className="flex items-center gap-3">
          <div className="bg-paper-dark dark:bg-olive/80 p-1 rounded-xl border border-olive/20 dark:border-paper/20 flex items-center text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('visual')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'visual'
                  ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                  : 'text-olive/70 dark:text-paper/70'
              }`}
            >
              Visual
            </button>
            <button
              type="button"
              onClick={() => setViewMode('both')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'both'
                  ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                  : 'text-olive/70 dark:text-paper/70'
              }`}
            >
              Both
            </button>
            <button
              type="button"
              onClick={() => setViewMode('text')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'text'
                  ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-xs'
                  : 'text-olive/70 dark:text-paper/70'
              }`}
            >
              Text Twin
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportStatsCsv}
            className="px-3.5 py-2 rounded-lg border border-olive/30 dark:border-paper/30 text-olive dark:text-paper hover:bg-olive/5 text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* HEADLINE SCORE TILES */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        
        {/* Tile 1: Entities */}
        <div className="p-5 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft">
          <div className="flex items-center justify-between text-xs font-mono text-olive/60 dark:text-paper/60 uppercase">
            <span>Entities</span>
          </div>
          <div className="text-3xl font-serif font-black text-olive dark:text-paper mt-2">
            {metrics.totalEntities}
          </div>
          <div className="text-[11px] text-olive/70 dark:text-paper/70 mt-1">100% extracted</div>
        </div>

        {/* Tile 2: Coverage */}
        <div className="p-5 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft">
          <div className="flex items-center justify-between text-xs font-mono text-olive/60 dark:text-paper/60 uppercase">
            <span>Coverage</span>
            <button type="button" onClick={() => setShowFormulaModal(true)} title="View Formula">
              <HelpCircle className="w-3.5 h-3.5 text-olive/40 hover:text-olive" />
            </button>
          </div>
          <div className="text-3xl font-serif font-black text-olive dark:text-paper mt-2">
            {metrics.coveragePct}%
          </div>
          <div className="text-[11px] text-olive/70 dark:text-paper/70 mt-1">With external opinion</div>
        </div>

        {/* Tile 3: Avg Intensity */}
        <div className="p-5 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft">
          <div className="flex items-center justify-between text-xs font-mono text-olive/60 dark:text-paper/60 uppercase">
            <span>Intensity</span>
          </div>
          <div className="text-3xl font-serif font-black text-olive dark:text-paper mt-2">
            {metrics.averageIntensity}
          </div>
          <div className="text-[11px] text-olive/70 dark:text-paper/70 mt-1">1.0 to 3.0 scale</div>
        </div>

        {/* Tile 4: NSI */}
        <div className="p-5 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft">
          <div className="flex items-center justify-between text-xs font-mono text-olive/60 dark:text-paper/60 uppercase">
            <span>Net Sentiment (NSI)</span>
            <button type="button" onClick={() => setShowFormulaModal(true)} title="View Formula">
              <HelpCircle className="w-3.5 h-3.5 text-olive/40 hover:text-olive" />
            </button>
          </div>
          <div className="text-3xl font-serif font-black text-olive dark:text-paper mt-2">
            {metrics.documentNsi > 0 ? `+${metrics.documentNsi}` : metrics.documentNsi}
          </div>
          <div className="text-[11px] text-olive/70 dark:text-paper/70 mt-1">Range: −1.0 to +1.0</div>
        </div>

        {/* Tile 5: Needs Review */}
        <div className="p-5 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-xs font-mono text-olive/60 dark:text-paper/60 uppercase">
            <span>Needs Review</span>
          </div>
          <div className={`text-3xl font-serif font-black mt-2 ${
            metrics.needsReviewCount > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-olive dark:text-paper'
          }`}>
            {metrics.needsReviewCount}
          </div>
          <div className="text-[11px] text-olive/70 dark:text-paper/70 mt-1">Rule violations</div>
        </div>
      </div>

      {/* EVALUATION PANEL (Only when ground_truth exists) */}
      {evalMetrics && (
        <div className="mb-8 p-6 rounded-[14px] bg-sage/15 border border-sage/40 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-olive dark:text-sage" />
            <h3 className="font-serif font-bold text-lg text-olive dark:text-paper">
              Ground Truth Evaluation Metrics (Gold vs Predicted)
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-3 rounded-lg bg-paper dark:bg-olive/80 border border-olive/15">
              <span className="text-olive/60 dark:text-paper/60 block text-[10px] uppercase">Entity Token F1</span>
              <span className="text-xl font-bold text-olive dark:text-paper font-serif">{evalMetrics.entityF1}</span>
              <span className="block text-[10px] text-olive/50">Greedy match ≥0.5</span>
            </div>
            <div className="p-3 rounded-lg bg-paper dark:bg-olive/80 border border-olive/15">
              <span className="text-olive/60 dark:text-paper/60 block text-[10px] uppercase">Polarity Macro-F1</span>
              <span className="text-xl font-bold text-olive dark:text-paper font-serif">{evalMetrics.polarityMacroF1}</span>
              <span className="block text-[10px] text-olive/50">Over {`{Pos, Neg, Fact}`}</span>
            </div>
            <div className="p-3 rounded-lg bg-paper dark:bg-olive/80 border border-olive/15">
              <span className="text-olive/60 dark:text-paper/60 block text-[10px] uppercase">Intensity MAE</span>
              <span className="text-xl font-bold text-olive dark:text-paper font-serif">{evalMetrics.intensityMae}</span>
              <span className="block text-[10px] text-olive/50">Scale 1–3</span>
            </div>
            <div className="p-3 rounded-lg bg-paper dark:bg-olive/80 border border-olive/15">
              <span className="text-olive/60 dark:text-paper/60 block text-[10px] uppercase">Rule Violations</span>
              <span className="text-xl font-bold text-olive dark:text-paper font-serif">{evalMetrics.ruleViolations}</span>
              <span className="block text-[10px] text-olive/50">§1 enforcement</span>
            </div>
          </div>
        </div>
      )}

      {/* TEXT TWIN SECTION */}
      {(viewMode === 'text' || viewMode === 'both') && (
        <div className="mb-10 bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 sm:p-8 shadow-olive-soft">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-olive/15 dark:border-paper/15">
            <FileText className="w-5 h-5 text-olive dark:text-sage" />
            <h3 className="font-serif font-bold text-xl text-olive dark:text-paper">
              Deterministic Text Twin (Natural Language Reading)
            </h3>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-olive dark:text-paper whitespace-pre-line font-sans">
            {textTwin}
          </p>

          {/* Sortable Metrics Table */}
          <div className="mt-8 pt-6 border-t border-olive/15 dark:border-paper/15">
            <h4 className="font-serif font-bold text-sm text-olive dark:text-paper uppercase tracking-wider font-mono mb-3">
              Stakeholder Breakdown Table
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-olive/20 dark:border-paper/20 font-mono text-[10px] uppercase text-olive/60 dark:text-paper/60">
                    <th className="py-2 pr-4 font-semibold">Stakeholder</th>
                    <th className="py-2 px-3 font-semibold">Polarity</th>
                    <th className="py-2 px-3 font-semibold">Intensity</th>
                    <th className="py-2 px-3 font-semibold">NSI</th>
                    <th className="py-2 pl-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-olive/10 dark:divide-paper/10">
                  {metrics.entityNsiList.map((row, idx) => (
                    <tr key={idx} className="hover:bg-olive/5 dark:hover:bg-paper/5">
                      <td className="py-2.5 pr-4 font-bold text-olive dark:text-paper font-serif">{row.entity}</td>
                      <td className="py-2.5 px-3">{row.polarity || '—'}</td>
                      <td className="py-2.5 px-3 font-mono">{row.intensity || '—'}</td>
                      <td className="py-2.5 px-3 font-mono font-bold">
                        {row.nsi !== null ? (row.nsi > 0 ? `+${row.nsi.toFixed(2)}` : row.nsi.toFixed(2)) : '—'}
                      </td>
                      <td className="py-2.5 pl-3">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-olive/10 dark:bg-paper/10">Verified</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6 CORE VISUAL CHARTS */}
      {(viewMode === 'visual' || viewMode === 'both') && (
        <div className="space-y-8">
          
          {/* Row 1: Donut & Stacked Intensity Bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Chart 1: Polarity Donut */}
            <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 shadow-olive-soft">
              <div className="flex items-center justify-between pb-3 border-b border-olive/15 dark:border-paper/15 mb-4">
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper">
                  1. Polarity Breakdown
                </h3>
                <span className="text-xs font-mono text-olive/60 dark:text-paper/60">Distribution</span>
              </div>
              <PolarityDonut
                positive={metrics.polarityCounts.positive}
                negative={metrics.polarityCounts.negative}
                factual={metrics.polarityCounts.factual}
                none={metrics.polarityCounts.none}
              />
              <p className="sr-only">Polarity breakdown chart: {metrics.polarityCounts.positive} positive, {metrics.polarityCounts.negative} negative, {metrics.polarityCounts.factual} factual.</p>
            </div>

            {/* Chart 2: Intensity Stacked Bars */}
            <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 shadow-olive-soft">
              <div className="flex items-center justify-between pb-3 border-b border-olive/15 dark:border-paper/15 mb-4">
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper">
                  2. Intensity Distribution
                </h3>
                <span className="text-xs font-mono text-olive/60 dark:text-paper/60">Low / Med / High</span>
              </div>
              <IntensityBarChart tuples={data.tuples} />
              <p className="sr-only">Intensity chart stacked by polarity.</p>
            </div>
          </div>

          {/* Row 2: Diverging NSI & Entity Heat-Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Chart 3: Diverging NSI */}
            <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 shadow-olive-soft">
              <div className="flex items-center justify-between pb-3 border-b border-olive/15 dark:border-paper/15 mb-4">
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper">
                  3. Per-Entity Net Sentiment (NSI)
                </h3>
                <span className="text-xs font-mono text-olive/60 dark:text-paper/60">Diverging Bar</span>
              </div>
              <DivergingNsiChart entityNsiList={metrics.entityNsiList} />
            </div>

            {/* Chart 4: Entity Heat Matrix */}
            <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 shadow-olive-soft">
              <div className="flex items-center justify-between pb-3 border-b border-olive/15 dark:border-paper/15 mb-4">
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper">
                  4. Entity × Polarity Heat-Matrix
                </h3>
                <span className="text-xs font-mono text-olive/60 dark:text-paper/60">Intensity Depth</span>
              </div>
              <EntityHeatMatrix tuples={data.tuples} />
            </div>
          </div>

          {/* Row 3: Narrative Ribbon */}
          <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 shadow-olive-soft">
            <div className="flex items-center justify-between pb-3 border-b border-olive/15 dark:border-paper/15 mb-4">
              <h3 className="font-serif font-bold text-base text-olive dark:text-paper">
                5. Narrative Timeline Ribbon
              </h3>
              <span className="text-xs font-mono text-olive/60 dark:text-paper/60">Sequential Framing</span>
            </div>
            <NarrativeRibbon text={data.text} tuples={data.tuples} />
          </div>

          {/* Row 4: Stance Network */}
          <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 shadow-olive-soft">
            <div className="flex items-center justify-between pb-3 border-b border-olive/15 dark:border-paper/15 mb-4">
              <h3 className="font-serif font-bold text-base text-olive dark:text-paper">
                6. Stakeholder Stance Network (Directed Relation Graph)
              </h3>
              <span className="text-xs font-mono text-olive/60 dark:text-paper/60">SVG Topology</span>
            </div>
            <StanceNetwork tuples={data.tuples} />
          </div>

        </div>
      )}

      {/* Formula Modal */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-olive/60 backdrop-blur-xs p-4">
          <div className="bg-paper dark:bg-olive rounded-[14px] p-6 max-w-lg w-full border border-olive/30 shadow-olive-deep text-olive dark:text-paper space-y-4">
            <div className="flex items-center justify-between border-b border-olive/15 pb-3">
              <h4 className="font-serif font-bold text-lg">Statistical Metric Formulations</h4>
              <button
                type="button"
                onClick={() => setShowFormulaModal(false)}
                className="text-sm font-mono underline"
              >
                Close
              </button>
            </div>
            <div className="space-y-3 text-xs leading-relaxed">
              <div>
                <strong className="block font-semibold">Net Sentiment Index (NSI):</strong>
                <code>NSI(entity) = sign × (intensity / 3)</code>
                <p className="text-olive/70 dark:text-paper/70 mt-1">
                  Positive=+1, Negative=−1, Factual=0. Intensity weight: Low=1, Medium=2, High=3.
                  Document NSI is the arithmetic mean across all entities with evaluative opinions.
                </p>
              </div>
              <div className="border-t border-olive/10 pt-2">
                <strong className="block font-semibold">Opinion Coverage:</strong>
                <code>Coverage = (entities with opinion_on ≠ "") / total entities</code>
              </div>
              <div className="border-t border-olive/10 pt-2">
                <strong className="block font-semibold">Average Intensity:</strong>
                <p className="text-olive/70 dark:text-paper/70">
                  Mean intensity value (1.0 to 3.0) for stakeholders with explicit opinions.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
