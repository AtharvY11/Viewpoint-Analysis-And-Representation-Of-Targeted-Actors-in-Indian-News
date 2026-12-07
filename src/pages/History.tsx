import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { Polarity } from '@/types';
import enFixture from '@/../fixtures/augmented_en.json';
import hiFixture from '@/../fixtures/augmented_hi.json';
import { 
  Search, 
  Filter, 
  Trash2, 
  FileText, 
  BarChart2, 
  Download, 
  RotateCw, 
  Sparkles,
  Calendar,
  Languages,
  CheckSquare,
  Square
} from 'lucide-react';

interface HistoryItem {
  id: string;
  title: string;
  language: 'English' | 'Hindi';
  source_type: 'paste' | 'upload';
  entity_count: number;
  dominant_polarity: Polarity;
  nsi: number;
  model_version: string;
  created_at: string;
}

export const History: React.FC = () => {
  const { t } = useI18n();

  const [items, setItems] = useState<HistoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLang, setFilterLang] = useState<'all' | 'English' | 'Hindi'>('all');
  const [filterPolarity, setFilterPolarity] = useState<'all' | 'Positive' | 'Negative' | 'Factual'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Initialize history items from localStorage or defaults
  useEffect(() => {
    const stored = localStorage.getItem('varta_history');
    if (stored) {
      try {
        setItems(JSON.parse(stored));
        return;
      } catch (e) {}
    }

    const defaultItems: HistoryItem[] = [
      {
        id: 'doc_en_001',
        title: enFixture.title,
        language: 'English',
        source_type: 'paste',
        entity_count: enFixture.tuples.length,
        dominant_polarity: 'Positive',
        nsi: 0.33,
        model_version: enFixture.model_version,
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 'doc_hi_002',
        title: hiFixture.title,
        language: 'Hindi',
        source_type: 'paste',
        entity_count: hiFixture.tuples.length,
        dominant_polarity: 'Negative',
        nsi: -0.17,
        model_version: hiFixture.model_version,
        created_at: new Date(Date.now() - 3600000 * 14).toISOString(),
      },
    ];

    setItems(defaultItems);
    localStorage.setItem('varta_history', JSON.stringify(defaultItems));
  }, []);

  const saveItems = (newItems: HistoryItem[]) => {
    setItems(newItems);
    localStorage.setItem('varta_history', JSON.stringify(newItems));
  };

  const handleDeleteOne = (id: string) => {
    const updated = items.filter((i) => i.id !== id);
    saveItems(updated);
    setDeleteConfirmId(null);
    setSelectedIds(selectedIds.filter((selId) => selId !== id));
  };

  const handleBulkDelete = () => {
    const updated = items.filter((i) => !selectedIds.includes(i.id));
    saveItems(updated);
    setSelectedIds([]);
  };

  // Filter items
  const filtered = items.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLang = filterLang === 'all' || item.language === filterLang;
    const matchesPol = filterPolarity === 'all' || item.dominant_polarity === filterPolarity;
    return matchesSearch && matchesLang && matchesPol;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-olive/15 dark:border-paper/15 mb-8 gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
            Database Archive (RLS Protected)
          </span>
          <h1 className="text-3xl font-serif font-black text-olive dark:text-paper mt-1">
            Analysis History
          </h1>
        </div>

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={handleBulkDelete}
            className="px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-bold hover:bg-red-800 flex items-center gap-2 shadow-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Selected ({selectedIds.length})</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-paper dark:bg-olive/80 border border-olive/15 dark:border-paper/15 shadow-xs mb-6">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-olive/50 dark:text-paper/50 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search analysis records by title..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-olive/20 dark:border-paper/20 bg-paper-dark dark:bg-olive/60"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-mono text-olive/70 dark:text-paper/70">Lang:</span>
            <select
              value={filterLang}
              onChange={(e) => setFilterLang(e.target.value as any)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-olive/20 dark:border-paper/20 bg-paper-dark dark:bg-olive/60"
            >
              <option value="all">All Languages</option>
              <option value="English">English</option>
              <option value="Hindi">हिन्दी</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-mono text-olive/70 dark:text-paper/70">Polarity:</span>
            <select
              value={filterPolarity}
              onChange={(e) => setFilterPolarity(e.target.value as any)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-olive/20 dark:border-paper/20 bg-paper-dark dark:bg-olive/60"
            >
              <option value="all">All Polarities</option>
              <option value="Positive">Positive</option>
              <option value="Negative">Negative</option>
              <option value="Factual">Factual</option>
            </select>
          </div>
        </div>
      </div>

      {/* Records Table */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-[14px] bg-paper dark:bg-olive/80 border border-olive/15 dark:border-paper/15 shadow-olive-soft">
          <FileText className="w-12 h-12 text-olive/40 dark:text-paper/40 mx-auto mb-3" />
          <h3 className="font-serif font-bold text-lg text-olive dark:text-paper">No Records Found</h3>
          <p className="text-xs text-olive/70 dark:text-paper/70 mt-1 max-w-sm mx-auto mb-6">
            Try adjusting your search filters or analyse a new news passage to build your history.
          </p>
          <Link
            to="/analyze"
            className="inline-block px-5 py-2.5 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg text-xs font-semibold shadow-xs hover:opacity-90"
          >
            Analyse a Document
          </Link>
        </div>
      ) : (
        <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 shadow-olive-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-olive/15 dark:border-paper/15 font-mono text-[10px] uppercase text-olive/60 dark:text-paper/60 bg-paper-dark/30 dark:bg-olive/60">
                  <th className="py-3 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filtered.length && filtered.length > 0}
                      onChange={() => {
                        if (selectedIds.length === filtered.length) setSelectedIds([]);
                        else setSelectedIds(filtered.map((i) => i.id));
                      }}
                      className="rounded border-olive/30 w-4 h-4 text-olive"
                    />
                  </th>
                  <th className="py-3 px-4 font-semibold">Title (First 60 chars)</th>
                  <th className="py-3 px-3 font-semibold">Language</th>
                  <th className="py-3 px-3 font-semibold">Entities</th>
                  <th className="py-3 px-3 font-semibold">Net Sentiment (NSI)</th>
                  <th className="py-3 px-3 font-semibold">Model</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-olive/10 dark:divide-paper/10">
                {filtered.map((item) => {
                  const isChecked = selectedIds.includes(item.id);
                  const isHindi = item.language === 'Hindi';

                  return (
                    <tr key={item.id} className="hover:bg-olive/5 dark:hover:bg-paper/5 transition-colors">
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) setSelectedIds(selectedIds.filter((id) => id !== item.id));
                            else setSelectedIds([...selectedIds, item.id]);
                          }}
                          className="rounded border-olive/30 w-4 h-4 text-olive"
                        />
                      </td>
                      <td className="py-3.5 px-4">
                        <Link
                          to={`/results/${item.id}`}
                          className={`font-serif font-bold text-sm text-olive dark:text-paper hover:underline block max-w-md truncate ${
                            isHindi ? 'font-devanagari' : ''
                          }`}
                        >
                          {item.title}
                        </Link>
                        <span className="text-[10px] font-mono text-olive/50 dark:text-paper/50">
                          {item.id} • {item.source_type}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-olive/10 dark:bg-paper/10 font-mono text-[10px] font-semibold">
                          {item.language}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-mono font-semibold">
                        {item.entity_count}
                      </td>
                      <td className="py-3.5 px-3 font-mono">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              item.nsi > 0 ? 'bg-sage' : item.nsi < 0 ? 'bg-olive dark:bg-paper' : 'bg-olive/30'
                            }`}
                          />
                          <span className="font-bold">
                            {item.nsi > 0 ? `+${item.nsi.toFixed(2)}` : item.nsi.toFixed(2)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[10px] text-olive/70 dark:text-paper/70">
                        {item.model_version}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[10px] text-olive/60 dark:text-paper/60 whitespace-nowrap">
                        {new Date(item.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/results/${item.id}`}
                            className="p-1 rounded text-olive/80 dark:text-paper/80 hover:bg-olive/10"
                            title="Open Results"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            to={`/statistics/${item.id}`}
                            className="p-1 rounded text-olive/80 dark:text-paper/80 hover:bg-olive/10"
                            title="View Statistics"
                          >
                            <BarChart2 className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(item.id)}
                            className="p-1 rounded text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-olive/60 backdrop-blur-xs p-4">
          <div className="bg-paper dark:bg-olive rounded-[14px] p-6 max-w-sm w-full border border-olive/30 shadow-olive-deep text-olive dark:text-paper">
            <h4 className="font-serif font-bold text-lg mb-2">Delete Analysis Record?</h4>
            <p className="text-xs text-olive/80 dark:text-paper/80 mb-6">
              This will permanently delete this analysis and all reviewed 5-tuples from your private database partition.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-lg border border-olive/20 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteOne(deleteConfirmId)}
                className="px-4 py-2 rounded-lg bg-red-700 text-white text-xs font-bold hover:bg-red-800"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
