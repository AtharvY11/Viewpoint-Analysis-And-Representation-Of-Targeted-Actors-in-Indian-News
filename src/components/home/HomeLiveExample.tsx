import React, { useState } from 'react';
import { useI18n } from '@/i18n';
import { useLensStore } from '@/store/lensStore';
import { PolarityBadge } from '@/components/ui/PolarityBadge';
import { IntensityMeter } from '@/components/ui/IntensityMeter';
import enFixture from '@/../fixtures/augmented_en.json';
import hiFixture from '@/../fixtures/augmented_hi.json';
import { Eye, Info, Sparkles, CheckCircle2 } from 'lucide-react';
import { VartaTuple } from '@/types';

export const HomeLiveExample: React.FC = () => {
  const { t, lang } = useI18n();
  const [activeLangTab, setActiveLangTab] = useState<'English' | 'Hindi'>('English');
  const { activeEntity, setActiveEntity, clearLens } = useLensStore();

  const currentFixture = activeLangTab === 'English' ? enFixture : hiFixture;
  const isHindi = activeLangTab === 'Hindi';

  // Helper to check if a tuple is currently focused in the Entity Lens
  const isFocused = (entityName: string) => {
    if (!activeEntity) return true; // all normal
    return activeEntity === entityName;
  };

  return (
    <section id="live-example" className="py-16 border-y border-olive/15 dark:border-paper/15 bg-paper/60 dark:bg-olive/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage/20 border border-sage/40 text-olive dark:text-paper text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-olive dark:text-sage" />
              Live Interactive Demonstration
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-olive dark:text-paper">
              The Newsroom Clipping & Entity Lens
            </h2>
            <p className="text-sm text-olive/75 dark:text-paper/75 mt-1 max-w-2xl">
              Hover over any stakeholder card or highlighted phrase to activate the <span className="font-semibold text-olive dark:text-sage">Entity Lens</span>. Unrelated passages instantly dim to 25% focus.
            </p>
          </div>

          {/* Language Toggle for Demo */}
          <div className="flex items-center bg-paper-dark dark:bg-olive/80 p-1 rounded-xl border border-olive/20 dark:border-paper/20 self-start md:self-auto">
            <button
              type="button"
              onClick={() => {
                setActiveLangTab('English');
                clearLens();
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeLangTab === 'English'
                  ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-sm'
                  : 'text-olive/70 dark:text-paper/70 hover:text-olive'
              }`}
            >
              English Sample
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveLangTab('Hindi');
                clearLens();
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeLangTab === 'Hindi'
                  ? 'bg-olive text-paper dark:bg-sage dark:text-olive shadow-sm'
                  : 'text-olive/70 dark:text-paper/70 hover:text-olive'
              }`}
            >
              हिन्दी नमूना
            </button>
          </div>
        </div>

        {/* Two-Column Editorial Board */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: The Clipping */}
          <div className="lg:col-span-7 bg-paper dark:bg-olive/90 rounded-[14px] p-6 sm:p-8 border border-olive/20 dark:border-paper/20 shadow-olive-soft">
            <div className="flex items-center justify-between pb-4 border-b border-olive/15 dark:border-paper/15 mb-5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-olive dark:bg-sage animate-pulse" />
                <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
                  Source Clipping • {currentFixture.language}
                </span>
              </div>
              <span className="text-xs font-mono text-olive/60 dark:text-paper/60">
                {currentFixture.doc_id}
              </span>
            </div>

            {/* Clipping Heading */}
            <h3 className={`text-xl font-serif font-bold text-olive dark:text-paper mb-4 leading-snug ${isHindi ? 'font-devanagari' : ''}`}>
              {currentFixture.title}
            </h3>

            {/* Clipping Paragraph with Highlighted Spans */}
            <div 
              className={`text-base leading-relaxed text-olive dark:text-paper tracking-normal ${
                isHindi ? 'font-devanagari' : ''
              }`}
              lang={isHindi ? 'hi' : 'en'}
            >
              {activeLangTab === 'English' ? (
                <>
                  The{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Ministry of Finance')}
                    onMouseLeave={clearLens}
                    className={`font-semibold cursor-pointer underline decoration-olive/40 underline-offset-4 transition-all ${
                      isFocused('Ministry of Finance') ? 'opacity-100 bg-olive/10 px-1 rounded' : 'opacity-25'
                    }`}
                  >
                    Ministry of Finance
                  </span>{' '}
                  presented{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Ministry of Finance')}
                    onMouseLeave={clearLens}
                    className={`highlight-on cursor-pointer transition-all ${
                      isFocused('Ministry of Finance') ? 'opacity-100 ring-2 ring-sage' : 'opacity-25'
                    }`}
                    title="Opinion ON Ministry of Finance"
                  >
                    an ambitious fiscal roadmap
                  </span>{' '}
                  today, claiming that{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Ministry of Finance')}
                    onMouseLeave={clearLens}
                    className={`highlight-by cursor-pointer transition-all ${
                      isFocused('Ministry of Finance') ? 'opacity-100' : 'opacity-25'
                    }`}
                    title="Opinion BY Ministry of Finance"
                  >
                    targeted fuel tax rationalization and buffer stock operations will swiftly bring retail prices under control
                  </span>
                  . While retail traders welcomed the liquidity measures, the{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Opposition Coalition')}
                    onMouseLeave={clearLens}
                    className={`font-semibold cursor-pointer underline decoration-olive/40 underline-offset-4 transition-all ${
                      isFocused('Opposition Coalition') ? 'opacity-100 bg-olive/10 px-1 rounded' : 'opacity-25'
                    }`}
                  >
                    Opposition Coalition
                  </span>{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Opposition Coalition')}
                    onMouseLeave={clearLens}
                    className={`highlight-on cursor-pointer transition-all ${
                      isFocused('Opposition Coalition') ? 'opacity-100 ring-2 ring-sage' : 'opacity-25'
                    }`}
                  >
                    sharply criticized the package
                  </span>{' '}
                  as{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Opposition Coalition')}
                    onMouseLeave={clearLens}
                    className={`highlight-by cursor-pointer transition-all ${
                      isFocused('Opposition Coalition') ? 'opacity-100' : 'opacity-25'
                    }`}
                  >
                    a desperate cosmetic measure that offers no genuine structural relief to salaried workers
                  </span>
                  . Meanwhile,{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Reserve Bank of India')}
                    onMouseLeave={clearLens}
                    className={`font-semibold cursor-pointer underline decoration-olive/40 underline-offset-4 transition-all ${
                      isFocused('Reserve Bank of India') ? 'opacity-100 bg-olive/10 px-1 rounded' : 'opacity-25'
                    }`}
                  >
                    Reserve Bank of India
                  </span>{' '}
                  Governor affirmed that{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Reserve Bank of India')}
                    onMouseLeave={clearLens}
                    className={`highlight-by cursor-pointer transition-all ${
                      isFocused('Reserve Bank of India') ? 'opacity-100' : 'opacity-25'
                    }`}
                  >
                    headline inflation is steadily moderating toward the four percent target, adding that the central bank remains vigilant against recurring food price spikes
                  </span>
                  . The{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Confederation of Indian Industry')}
                    onMouseLeave={clearLens}
                    className={`font-semibold cursor-pointer underline decoration-olive/40 underline-offset-4 transition-all ${
                      isFocused('Confederation of Indian Industry') ? 'opacity-100 bg-olive/10 px-1 rounded' : 'opacity-25'
                    }`}
                  >
                    Confederation of Indian Industry
                  </span>{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Confederation of Indian Industry')}
                    onMouseLeave={clearLens}
                    className={`highlight-on cursor-pointer transition-all ${
                      isFocused('Confederation of Indian Industry') ? 'opacity-100 ring-2 ring-sage' : 'opacity-25'
                    }`}
                  >
                    lauded the policy package
                  </span>{' '}
                  as{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('Confederation of Indian Industry')}
                    onMouseLeave={clearLens}
                    className={`highlight-by cursor-pointer transition-all ${
                      isFocused('Confederation of Indian Industry') ? 'opacity-100' : 'opacity-25'
                    }`}
                  >
                    a prudent, growth-conscious intervention that preserves capital expenditure while shielding vulnerable households
                  </span>
                  .
                </>
              ) : (
                <>
                  <span
                    onMouseEnter={() => setActiveEntity('वित्त मंत्रालय')}
                    onMouseLeave={clearLens}
                    className={`font-semibold cursor-pointer underline decoration-olive/40 underline-offset-4 transition-all ${
                      isFocused('वित्त मंत्रालय') ? 'opacity-100 bg-olive/10 px-1 rounded' : 'opacity-25'
                    }`}
                  >
                    वित्त मंत्रालय
                  </span>{' '}
                  ने आज संसद में घोषणा की कि{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('वित्त मंत्रालय')}
                    onMouseLeave={clearLens}
                    className={`highlight-by cursor-pointer transition-all ${
                      isFocused('वित्त मंत्रालय') ? 'opacity-100' : 'opacity-25'
                    }`}
                  >
                    आधुनिक अवसंरचना के लिए रिकॉर्ड पूंजीगत व्यय से आर्थिक वृद्धि को नई गति मिलेगी
                  </span>
                  । दूसरी ओर,{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('किसान संयुक्त मोर्चा')}
                    onMouseLeave={clearLens}
                    className={`font-semibold cursor-pointer underline decoration-olive/40 underline-offset-4 transition-all ${
                      isFocused('किसान संयुक्त मोर्चा') ? 'opacity-100 bg-olive/10 px-1 rounded' : 'opacity-25'
                    }`}
                  >
                    किसान संयुक्त मोर्चा
                  </span>{' '}
                  ने{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('किसान संयुक्त मोर्चा')}
                    onMouseLeave={clearLens}
                    className={`highlight-on cursor-pointer transition-all ${
                      isFocused('किसान संयुक्त मोर्चा') ? 'opacity-100 ring-2 ring-sage' : 'opacity-25'
                    }`}
                  >
                    कड़े शब्दों में बजट आवंटन को निराशाजनक करार दिया
                  </span>{' '}
                  और इसे{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('किसान संयुक्त मोर्चा')}
                    onMouseLeave={clearLens}
                    className={`highlight-by cursor-pointer transition-all ${
                      isFocused('किसान संयुक्त मोर्चा') ? 'opacity-100' : 'opacity-25'
                    }`}
                  >
                    निराशाजनक और किसानों की अनदेखी करने वाला फैसला
                  </span>{' '}
                  बताया। इसी बीच{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('भारतीय रेलवे')}
                    onMouseLeave={clearLens}
                    className={`font-semibold cursor-pointer underline decoration-olive/40 underline-offset-4 transition-all ${
                      isFocused('भारतीय रेलवे') ? 'opacity-100 bg-olive/10 px-1 rounded' : 'opacity-25'
                    }`}
                  >
                    भारतीय रेलवे
                  </span>{' '}
                  ने दावा किया कि{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('भारतीय रेलवे')}
                    onMouseLeave={clearLens}
                    className={`highlight-by cursor-pointer transition-all ${
                      isFocused('भारतीय रेलवे') ? 'opacity-100' : 'opacity-25'
                    }`}
                  >
                    नई सुरक्षा प्रणालियों और वंदे भारत नेटवर्क के विस्तार से यात्रा समय में अभूतपूर्व कमी आएगी
                  </span>
                  ।{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('उद्योग मंडल')}
                    onMouseLeave={clearLens}
                    className={`font-semibold cursor-pointer underline decoration-olive/40 underline-offset-4 transition-all ${
                      isFocused('उद्योग मंडल') ? 'opacity-100 bg-olive/10 px-1 rounded' : 'opacity-25'
                    }`}
                  >
                    उद्योग मंडल
                  </span>{' '}
                  ने{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('उद्योग मंडल')}
                    onMouseLeave={clearLens}
                    className={`highlight-on cursor-pointer transition-all ${
                      isFocused('उद्योग मंडल') ? 'opacity-100 ring-2 ring-sage' : 'opacity-25'
                    }`}
                  >
                    इस योजना की सराहना करते हुए कहा
                  </span>{' '}
                  कि{' '}
                  <span
                    onMouseEnter={() => setActiveEntity('उद्योग मंडल')}
                    onMouseLeave={clearLens}
                    className={`highlight-by cursor-pointer transition-all ${
                      isFocused('उद्योग मंडल') ? 'opacity-100' : 'opacity-25'
                    }`}
                  >
                    विनिर्माण क्षेत्र और लॉजिस्टिक्स को इससे भारी प्रोत्साहन मिलेगा
                  </span>
                  ।
                </>
              )}
            </div>

            {/* Highlight Legend */}
            <div className="mt-8 pt-4 border-t border-olive/15 dark:border-paper/15 flex flex-wrap items-center gap-4 text-xs text-olive/75 dark:text-paper/75">
              <span className="font-semibold text-olive dark:text-paper">Highlight Key:</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 h-0.5 bg-olive dark:bg-sage inline-block border-b-2 border-olive dark:border-sage" />
                <span>Opinion <strong>By</strong> Entity (Underline)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-3 bg-sage/50 rounded inline-block" />
                <span>Opinion <strong>On</strong> Entity (Sage Marker)</span>
              </span>
              <span className="inline-flex items-center gap-1 ml-auto text-xs font-mono text-olive/60 dark:text-paper/60">
                <Eye className="w-3.5 h-3.5" />
                Hovering activates 25% dimming
              </span>
            </div>
          </div>

          {/* Right: Stakeholder Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between pb-2">
              <h4 className="text-sm font-bold uppercase tracking-wider font-mono text-olive/70 dark:text-paper/70">
                Stakeholders Extracted ({currentFixture.tuples.length})
              </h4>
              {activeEntity && (
                <button
                  type="button"
                  onClick={clearLens}
                  className="text-xs font-medium text-olive dark:text-sage underline hover:opacity-80"
                >
                  Reset Focus
                </button>
              )}
            </div>

            <div className="space-y-3.5">
              {(currentFixture.tuples as unknown as VartaTuple[]).map((tuple: VartaTuple, idx: number) => {
                const focused = isFocused(tuple.target_entity);
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setActiveEntity(tuple.target_entity)}
                    onMouseLeave={clearLens}
                    onClick={() => setActiveEntity(activeEntity === tuple.target_entity ? null : tuple.target_entity)}
                    tabIndex={0}
                    role="button"
                    aria-pressed={activeEntity === tuple.target_entity}
                    className={`p-4 sm:p-5 rounded-[14px] border transition-all duration-300 text-left cursor-pointer outline-hidden ${
                      focused
                        ? 'bg-paper dark:bg-olive/95 border-olive/30 dark:border-paper/30 shadow-olive-card scale-[1.01] ring-2 ring-olive/20 dark:ring-sage/40'
                        : 'bg-paper/40 dark:bg-olive/40 border-olive/10 dark:border-paper/10 opacity-25'
                    }`}
                  >
                    {/* Entity Header & Badges */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h5 className={`font-serif font-bold text-base text-olive dark:text-paper ${isHindi ? 'font-devanagari' : ''}`}>
                          {tuple.target_entity}
                        </h5>
                        <div className="flex items-center gap-2 mt-1">
                          <PolarityBadge polarity={tuple.polarity_towards_target_entity} size="sm" />
                          <IntensityMeter intensity={tuple.intensity} size="sm" />
                        </div>
                      </div>
                      {tuple.confidence && (
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-olive/5 dark:bg-paper/10 text-olive/70 dark:text-paper/70 border border-olive/10 dark:border-paper/10">
                          {Math.round(tuple.confidence.polarity * 100)}% conf
                        </span>
                      )}
                    </div>

                    {/* Says (Opinion By) */}
                    {tuple.opinion_by_target_entity && (
                      <div className="mb-2 text-xs">
                        <span className="font-semibold text-olive/80 dark:text-paper/80 block uppercase text-[10px] tracking-wider mb-0.5 font-mono">
                          Says:
                        </span>
                        <p className={`text-olive dark:text-paper/90 italic pl-2 border-l-2 border-olive dark:border-sage ${isHindi ? 'font-devanagari' : ''}`}>
                          "{tuple.opinion_by_target_entity}"
                        </p>
                      </div>
                    )}

                    {/* Is described as (Opinion On) */}
                    {tuple.opinion_on_target_entity ? (
                      <div className="text-xs">
                        <span className="font-semibold text-olive/80 dark:text-paper/80 block uppercase text-[10px] tracking-wider mb-0.5 font-mono">
                          Framed As:
                        </span>
                        <p className={`text-olive dark:text-paper/90 pl-2 border-l-2 border-sage font-medium ${isHindi ? 'font-devanagari' : ''}`}>
                          "{tuple.opinion_on_target_entity}"
                        </p>
                      </div>
                    ) : (
                      <div className="text-xs text-olive/50 dark:text-paper/50 italic mt-1">
                        No external opinion expressed toward this entity.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
