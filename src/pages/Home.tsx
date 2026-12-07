import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { HomeLiveExample } from '@/components/home/HomeLiveExample';
import { 
  ArrowRight, 
  FileSearch, 
  UserCheck, 
  Quote, 
  Sparkles, 
  Scale, 
  Activity, 
  ChevronDown, 
  Check, 
  Languages, 
  Newspaper, 
  GraduationCap, 
  ShieldAlert, 
  BarChart3,
  Layers
} from 'lucide-react';
import { PolarityBadge } from '@/components/ui/PolarityBadge';
import { IntensityMeter } from '@/components/ui/IntensityMeter';

export const Home: React.FC = () => {
  const { t, lang } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28 border-b border-olive/15 dark:border-paper/15 paper-grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            
            {/* Newsroom Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-olive/10 dark:bg-paper/10 border border-olive/15 dark:border-paper/20 text-xs font-mono uppercase tracking-wider text-olive dark:text-paper mb-6">
              <span className="w-2 h-2 rounded-full bg-sage" />
              <span>Computational Opinion Analysis • EN & HI</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-olive dark:text-paper leading-[1.1] mb-6">
              {t('hero.title')}
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-olive/80 dark:text-paper/80 leading-relaxed mb-8 max-w-2xl font-sans">
              {t('hero.subtitle')}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/analyze"
                className="min-h-[48px] px-6 py-3 rounded-xl bg-olive text-paper dark:bg-sage dark:text-olive font-semibold text-sm hover:opacity-95 shadow-olive-soft transition-all flex items-center gap-2 group"
              >
                <span>{t('hero.ctaAnalyze')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <a
                href="#live-example"
                className="min-h-[48px] px-6 py-3 rounded-xl border border-olive/30 dark:border-paper/30 text-olive dark:text-paper font-medium text-sm hover:bg-olive/5 dark:hover:bg-paper/5 transition-colors flex items-center gap-2"
              >
                <span>{t('hero.ctaExample')}</span>
                <FileSearch className="w-4 h-4 text-olive/70 dark:text-paper/70" />
              </a>
            </div>

            {/* Quick Micro-Metrics */}
            <div className="mt-12 pt-8 border-t border-olive/15 dark:border-paper/15 grid grid-cols-3 gap-6 text-left max-w-xl">
              <div>
                <span className="block text-2xl font-serif font-bold text-olive dark:text-paper">5-Tuple</span>
                <span className="text-xs text-olive/60 dark:text-paper/60 uppercase font-mono">Precision framing</span>
              </div>
              <div>
                <span className="block text-2xl font-serif font-bold text-olive dark:text-paper">2 Languages</span>
                <span className="text-xs text-olive/60 dark:text-paper/60 uppercase font-mono">English & हिन्दी</span>
              </div>
              <div>
                <span className="block text-2xl font-serif font-bold text-olive dark:text-paper">20k Chars</span>
                <span className="text-xs text-olive/60 dark:text-paper/60 uppercase font-mono">Document capacity</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. LIVE EXAMPLE & ENTITY LENS */}
      <HomeLiveExample />

      {/* 3. 5-STEP STRIP: HOW VARTA READS A STORY */}
      <section className="py-20 bg-paper dark:bg-olive transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
              Methodology
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-olive dark:text-paper mt-1">
              {t('tupleExplainer.title')}
            </h2>
            <p className="text-sm text-olive/75 dark:text-paper/75 mt-2">
              {t('tupleExplainer.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 lg:gap-6">
            
            {/* Step 1 */}
            <div className="bg-paper-dark/60 dark:bg-olive/70 p-5 rounded-[14px] border border-olive/15 dark:border-paper/15 relative flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-olive text-paper dark:bg-sage dark:text-olive flex items-center justify-center mb-4">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper mb-2">
                  {t('tupleExplainer.step1Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('tupleExplainer.step1Desc')}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                FIELD 01 • STRING
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-paper-dark/60 dark:bg-olive/70 p-5 rounded-[14px] border border-olive/15 dark:border-paper/15 relative flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-olive text-paper dark:bg-sage dark:text-olive flex items-center justify-center mb-4">
                  <Quote className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper mb-2">
                  {t('tupleExplainer.step2Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('tupleExplainer.step2Desc')}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                FIELD 02 • QUOTE STRING
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-paper-dark/60 dark:bg-olive/70 p-5 rounded-[14px] border border-olive/15 dark:border-paper/15 relative flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-sage text-olive flex items-center justify-center mb-4">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper mb-2">
                  {t('tupleExplainer.step3Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('tupleExplainer.step3Desc')}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                FIELD 03 • FRAMING STRING
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-paper-dark/60 dark:bg-olive/70 p-5 rounded-[14px] border border-olive/15 dark:border-paper/15 relative flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-olive text-paper dark:bg-sage dark:text-olive flex items-center justify-center mb-4">
                  <Scale className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper mb-2">
                  {t('tupleExplainer.step4Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('tupleExplainer.step4Desc')}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                FIELD 04 • ENUM (▲ / ▼ / ●)
              </div>
            </div>

            {/* Step 5 */}
            <div className="bg-paper-dark/60 dark:bg-olive/70 p-5 rounded-[14px] border border-olive/15 dark:border-paper/15 relative flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-olive text-paper dark:bg-sage dark:text-olive flex items-center justify-center mb-4">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-base text-olive dark:text-paper mb-2">
                  {t('tupleExplainer.step5Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('tupleExplainer.step5Desc')}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                FIELD 05 • SCALE (1–3)
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. SUPPORTED LANGUAGES SECTION (TWO LARGE CARDS: ENGLISH & HINDI) */}
      <section className="py-20 border-t border-olive/15 dark:border-paper/15 bg-paper/50 dark:bg-olive/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-2">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
                Vernacular Intelligence
              </span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-olive dark:text-paper mt-1">
                {t('hero.supportedLangs')}
              </h2>
            </div>
            <p className="text-xs font-mono text-olive/60 dark:text-paper/60 italic">
              {t('hero.moreComing')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* English Card */}
            <div className="bg-paper dark:bg-olive/80 rounded-[14px] p-6 sm:p-8 border border-olive/20 dark:border-paper/20 shadow-olive-card">
              <div className="flex items-center justify-between pb-4 border-b border-olive/15 dark:border-paper/15 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold font-serif text-olive dark:text-paper">English</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-olive/10 dark:bg-paper/10 font-mono">Latin Script</span>
                </div>
                <span className="text-xs text-sage font-semibold uppercase tracking-wider">Trained & Active</span>
              </div>
              <p className="text-sm text-olive/75 dark:text-paper/75 mb-4">
                National broadsheets, policy statements, economic releases, and parliamentary transcripts.
              </p>
              {/* Short snippet */}
              <div className="p-4 rounded-lg bg-paper-dark/70 dark:bg-olive/60 text-xs text-olive dark:text-paper leading-relaxed border border-olive/10 dark:border-paper/10">
                "The <span className="font-bold underline decoration-olive">Reserve Bank of India</span> reaffirmed that inflation is moderating, while the <span className="highlight-on">policy package was lauded</span> by industry leaders."
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="font-mono text-olive/60 dark:text-paper/60">Target: RBI, Industry Leaders</span>
                <PolarityBadge polarity="Positive" size="sm" />
              </div>
            </div>

            {/* Hindi Card */}
            <div className="bg-paper dark:bg-olive/80 rounded-[14px] p-6 sm:p-8 border border-olive/20 dark:border-paper/20 shadow-olive-card">
              <div className="flex items-center justify-between pb-4 border-b border-olive/15 dark:border-paper/15 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold font-serif font-devanagari text-olive dark:text-paper">हिन्दी</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-olive/10 dark:bg-paper/10 font-mono">देवनागरी लिपि</span>
                </div>
                <span className="text-xs text-sage font-semibold uppercase tracking-wider">Trained & Active</span>
              </div>
              <p className="text-sm text-olive/75 dark:text-paper/75 mb-4 font-devanagari">
                राष्ट्रीय एवं क्षेत्रीय समाचार पत्र, सरकारी विज्ञप्तियाँ, किसान आंदोलन एवं संपादकीय लेख।
              </p>
              {/* Short snippet */}
              <div className="p-4 rounded-lg bg-paper-dark/70 dark:bg-olive/60 text-xs text-olive dark:text-paper leading-relaxed font-devanagari border border-olive/10 dark:border-paper/10">
                "<span className="font-bold underline decoration-olive">वित्त मंत्रालय</span> ने रिकॉर्ड बजट की घोषणा की, जबकि <span className="highlight-on">विपक्ष ने योजना को निराशाजनक बताया</span>।"
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="font-mono text-olive/60 dark:text-paper/60">लक्षित: वित्त मंत्रालय, विपक्ष</span>
                <PolarityBadge polarity="Negative" size="sm" />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. WHO IT'S FOR (4 ROLE CARDS) */}
      <section className="py-20 bg-paper dark:bg-olive transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
              Target Stakeholders
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-olive dark:text-paper mt-1">
              {t('audience.title')}
            </h2>
            <p className="text-sm text-olive/75 dark:text-paper/75 mt-2">
              {t('audience.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="p-6 rounded-[14px] bg-paper-dark/50 dark:bg-olive/70 border border-olive/15 dark:border-paper/15 shadow-olive-soft flex flex-col justify-between">
              <div>
                <Newspaper className="w-8 h-8 text-olive dark:text-sage mb-4" />
                <h3 className="font-serif font-bold text-lg text-olive dark:text-paper mb-2">
                  {t('audience.role1Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('audience.role1Desc')}
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                EDITORIAL INTEGRITY
              </div>
            </div>

            <div className="p-6 rounded-[14px] bg-paper-dark/50 dark:bg-olive/70 border border-olive/15 dark:border-paper/15 shadow-olive-soft flex flex-col justify-between">
              <div>
                <BarChart3 className="w-8 h-8 text-olive dark:text-sage mb-4" />
                <h3 className="font-serif font-bold text-lg text-olive dark:text-paper mb-2">
                  {t('audience.role2Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('audience.role2Desc')}
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                PR & COMMS INTELLIGENCE
              </div>
            </div>

            <div className="p-6 rounded-[14px] bg-paper-dark/50 dark:bg-olive/70 border border-olive/15 dark:border-paper/15 shadow-olive-soft flex flex-col justify-between">
              <div>
                <ShieldAlert className="w-8 h-8 text-olive dark:text-sage mb-4" />
                <h3 className="font-serif font-bold text-lg text-olive dark:text-paper mb-2">
                  {t('audience.role3Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('audience.role3Desc')}
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                FACT-CHECKING & MONITORING
              </div>
            </div>

            <div className="p-6 rounded-[14px] bg-paper-dark/50 dark:bg-olive/70 border border-olive/15 dark:border-paper/15 shadow-olive-soft flex flex-col justify-between">
              <div>
                <GraduationCap className="w-8 h-8 text-olive dark:text-sage mb-4" />
                <h3 className="font-serif font-bold text-lg text-olive dark:text-paper mb-2">
                  {t('audience.role4Title')}
                </h3>
                <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                  {t('audience.role4Desc')}
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-olive/10 dark:border-paper/10 text-[10px] font-mono text-olive/60 dark:text-paper/60">
                COMPUTATIONAL LINGUISTICS
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 6. CORE METRICS OVERVIEW */}
      <section className="py-20 border-t border-olive/15 dark:border-paper/15 bg-paper/60 dark:bg-olive/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
              Deterministic Analytics
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-olive dark:text-paper mt-1">
              {t('metricsSummary.title')}
            </h2>
            <p className="text-sm text-olive/75 dark:text-paper/75 mt-2">
              {t('metricsSummary.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/80 border border-olive/20 dark:border-paper/20 shadow-olive-card">
              <span className="text-xs font-mono text-olive/60 dark:text-paper/60">METRIC 01</span>
              <h3 className="font-serif font-bold text-xl text-olive dark:text-paper mt-1 mb-2">
                {t('metricsSummary.nsiTitle')}
              </h3>
              <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                {t('metricsSummary.nsiDesc')}
              </p>
              <div className="mt-4 font-mono text-[11px] p-2 rounded bg-olive/5 dark:bg-paper/10 text-olive/80 dark:text-paper/80">
                Formula: sign × (intensity / 3)
              </div>
            </div>

            <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/80 border border-olive/20 dark:border-paper/20 shadow-olive-card">
              <span className="text-xs font-mono text-olive/60 dark:text-paper/60">METRIC 02</span>
              <h3 className="font-serif font-bold text-xl text-olive dark:text-paper mt-1 mb-2">
                {t('metricsSummary.coverageTitle')}
              </h3>
              <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                {t('metricsSummary.coverageDesc')}
              </p>
              <div className="mt-4 font-mono text-[11px] p-2 rounded bg-olive/5 dark:bg-paper/10 text-olive/80 dark:text-paper/80">
                Formula: (entities with opinion_on ≠ "") / total
              </div>
            </div>

            <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/80 border border-olive/20 dark:border-paper/20 shadow-olive-card">
              <span className="text-xs font-mono text-olive/60 dark:text-paper/60">METRIC 03</span>
              <h3 className="font-serif font-bold text-xl text-olive dark:text-paper mt-1 mb-2">
                {t('metricsSummary.intensityTitle')}
              </h3>
              <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
                {t('metricsSummary.intensityDesc')}
              </p>
              <div className="mt-4 font-mono text-[11px] p-2 rounded bg-olive/5 dark:bg-paper/10 text-olive/80 dark:text-paper/80">
                Scale: Low=1, Medium=2, High=3
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ ACCORDIONS */}
      <section className="py-20 bg-paper dark:bg-olive transition-colors">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-olive dark:text-paper">
              {t('faq.title')}
            </h2>
          </div>

          <div className="space-y-4">
            {[1, 2, 3, 4].map((num) => {
              const qKey = `faq.q${num}`;
              const aKey = `faq.a${num}`;
              const isOpen = openFaq === num;

              return (
                <div
                  key={num}
                  className="rounded-[14px] border border-olive/20 dark:border-paper/20 bg-paper-dark/40 dark:bg-olive/60 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(num)}
                    className="w-full px-6 py-4 text-left font-serif font-bold text-base text-olive dark:text-paper flex items-center justify-between gap-4 focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span>{t(qKey)}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-olive/60 dark:text-paper/60 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-olive/80 dark:text-paper/80 leading-relaxed border-t border-olive/10 dark:border-paper/10">
                      {t(aKey)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

    </div>
  );
};
