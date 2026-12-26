import React, { useMemo } from 'react';
import { I18N } from '../data/i18n';
import { Icon } from './Icons';
import { getRegistrationStatus, parseDateString, formatShortDate } from '../utils/dates';

    export function AppFooter({ lang, onOpenHowWeVerify, onNavigateToNotice, opportunities = [], showExpired = false }) {
      const dataHealth = useMemo(() => {
        const list = Array.isArray(opportunities) ? opportunities : [];
        let activeCount = 0;
        let expiredCount = 0;
        let verifiedLinksCount = 0;
        let latestMs = 0;

        list.forEach(op => {
          if (getRegistrationStatus(op).isClosed) {
            expiredCount++;
          } else {
            activeCount++;
          }
          if (op.link_status === 'ok') {
            verifiedLinksCount++;
          }
          if (op.link_checked_at) {
            const d = parseDateString(op.link_checked_at);
            if (d && d.getTime() > latestMs) {
              latestMs = d.getTime();
            }
          }
        });

        const verifiedDateStr = latestMs > 0
          ? formatShortDate(new Date(latestMs))
          : 'N/A';

        return { activeCount, expiredCount, verifiedLinksCount, verifiedDateStr };
      }, [opportunities]);

      return (
        <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
                <span className="w-2.5 h-2.5 rounded-full bg-saffron-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                <span className="font-extrabold text-slate-800 dark:text-white ml-2">
                  Avsar · अवसर
                </span>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <button
                  type="button"
                  onClick={onOpenHowWeVerify}
                  className="inline-flex items-center gap-1 font-bold text-navy-700 dark:text-slate-300 hover:text-saffron-600 dark:hover:text-saffron-400 underline decoration-slate-300 dark:decoration-slate-700 cursor-pointer"
                >
                  <Icon name="shieldCheck" className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{lang === 'hi' ? 'सत्यापन मानक' : 'Verification Standard'}</span>
                </button>
                {onNavigateToNotice && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <button
                      type="button"
                      onClick={onNavigateToNotice}
                      className="inline-flex items-center gap-1 font-bold text-navy-700 dark:text-slate-300 hover:text-saffron-600 dark:hover:text-saffron-400 underline decoration-slate-300 dark:decoration-slate-700 cursor-pointer"
                    >
                      <Icon name="shieldCheck" className="w-3.5 h-3.5 text-saffron-500" />
                      <span>{lang === 'hi' ? 'परिपत्र एवं फ़र्ज़ी संदेश जांच' : '"Is this real?" Checker'}</span>
                    </button>
                  </>
                )}
              </div>
              <p>
                {lang === 'hi' 
                  ? 'भारत के छात्रों को अधिकार सम्पन्न बनाने हेतु समर्पित राष्ट्रीय अवसर मंच।' 
                  : 'Educated & Skilled Bharat · Unified National Opportunity Gateway'}
              </p>
            </div>
            <div className="text-[11px] text-slate-400 text-center sm:text-left border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <p>
                {lang === 'hi'
                  ? 'अस्वीकरण: अवसर एक गैर-व्यावसायिक सूचना एकत्रीकरण मंच है। सभी विवरण संबंधित मंत्रालयों व बोर्डों के आधिकारिक स्रोतों से संकलित हैं।'
                  : 'Disclaimer: Avsar is a non-commercial student discovery portal. All dates and eligibility criteria are verified directly from statutory government portals.'}
              </p>
              <div className="flex items-center gap-2 text-[10px] text-slate-400 shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <span>{lang === 'hi' ? 'केवल आधिकारिक स्रोत' : 'Statutory sources only'}</span>
              </div>
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 text-center sm:text-left border-t border-slate-100 dark:border-slate-800/70 pt-3 flex items-center justify-center sm:justify-start gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>
                {lang === 'hi'
                  ? `डेटा स्थिति: ${dataHealth.activeCount} सक्रिय · ${dataHealth.expiredCount} समाप्त (${showExpired ? 'प्रदर्शित' : 'छिपे हुए'}) · ${dataHealth.verifiedLinksCount} लिंक ${dataHealth.verifiedDateStr} को सत्यापित`
                  : `Data health: ${dataHealth.activeCount} active · ${dataHealth.expiredCount} expired ${showExpired ? 'shown' : 'hidden'} · ${dataHealth.verifiedLinksCount} links verified on ${dataHealth.verifiedDateStr}`}
              </span>
            </div>
          </div>
        </footer>
      );
    }

    // Root Avsar Application Component
