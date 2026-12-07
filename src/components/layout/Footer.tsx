import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/logo/Logo';
import { useI18n } from '@/i18n';
import { ShieldCheck, Cpu, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useI18n();

  return (
    <footer className="bg-paper dark:bg-olive border-t border-olive/15 dark:border-paper/15 mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-block">
              <Logo variant="full" size="sm" />
            </Link>
            <p className="text-sm text-olive/80 dark:text-paper/80 max-w-md leading-relaxed">
              {t('footer.tagline')}
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-olive/70 dark:text-paper/70 bg-olive/5 dark:bg-paper/5 px-3 py-1.5 rounded-md inline-flex border border-olive/10 dark:border-paper/10">
              <Cpu className="w-3.5 h-3.5 text-sage" />
              <span>{t('footer.modelVersion')}</span>
              <span className="mx-1">•</span>
              <span>PyTorch RoBERTa-Bilingual</span>
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-olive/60 dark:text-paper/60 font-mono">
              Product & Research
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/analyze" className="text-olive/80 dark:text-paper/80 hover:text-olive dark:hover:text-paper transition-colors">
                  {t('nav.analysis')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-olive/80 dark:text-paper/80 hover:text-olive dark:hover:text-paper transition-colors">
                  {t('footer.about')}
                </Link>
              </li>
              <li>
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-olive/80 dark:text-paper/80 hover:text-olive dark:hover:text-paper transition-colors inline-flex items-center gap-1"
                >
                  GitHub Repository <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Compliance & Policy */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-olive/60 dark:text-paper/60 font-mono">
              Integrity & Trust
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#privacy" className="text-olive/80 dark:text-paper/80 hover:text-olive dark:hover:text-paper transition-colors">
                  {t('footer.privacy')}
                </a>
              </li>
              <li>
                <a href="#terms" className="text-olive/80 dark:text-paper/80 hover:text-olive dark:hover:text-paper transition-colors">
                  {t('footer.terms')}
                </a>
              </li>
              <li className="flex items-center gap-1 text-xs text-olive/70 dark:text-paper/70 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-sage" />
                <span>WCAG 2.2 AA Verified</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Rule */}
        <div className="mt-12 pt-6 border-t border-olive/10 dark:border-paper/10 flex flex-col sm:flex-row items-center justify-between text-xs text-olive/60 dark:text-paper/60 gap-4">
          <p>© {new Date().getFullYear()} VARTA Research Group. {t('footer.rights')}</p>
          <p className="font-mono">English & हिन्दी Editorial Framing</p>
        </div>
      </div>
    </footer>
  );
};
