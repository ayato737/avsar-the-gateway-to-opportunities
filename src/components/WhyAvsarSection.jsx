import React, { useMemo } from 'react';
import { Icon } from './Icons';
import { getRegistrationStatus } from '../utils/dates';

    export function WhyAvsarSection({ opportunities = [], lang = 'en' }) {
      const stats = useMemo(() => {
        if (!Array.isArray(opportunities) || opportunities.length === 0) return null;
        const categories = new Set(opportunities.map(o => o.category).filter(Boolean));
        const officialCount = opportunities.filter(o => o.trust_badge === 'Official source').length;
        const openCount = opportunities.filter(o => !getRegistrationStatus(o).isClosed).length;
        return {
          total: opportunities.length,
          categories: categories.size,
          officialCount,
          openCount
        };
      }, [opportunities]);

      const wireUrl = 'https://m.thewire.in/article/ptiprnews/protean-vidyasaarathi-emerges-as-a-trusted-digital-first-scholarship-platform-empowering-lakhs-of-students-across-india';
      const idrUrl = 'https://idronline.org/article/education/why-many-marginalised-students-cant-access-scholarships/';

      return (
        <section
          aria-labelledby="why-avsar-heading"
          className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5"
        >
          {/* Header & concise problem framing */}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="why-avsar-heading"
                className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-white tracking-tight flex items-center gap-2"
              >
                <span className="w-1.5 h-6 rounded-full bg-saffron-500 inline-block shrink-0" aria-hidden="true" />
                <span>{lang === 'hi' ? 'अवसर क्यों' : 'Why Avsar'}</span>
              </h2>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-navy-50 dark:bg-navy-950 text-navy-700 dark:text-navy-200 border border-navy-200 dark:border-navy-800">
                {lang === 'hi' ? 'शोध क्या कहता है' : 'What research says'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'छात्रों को अक्सर छात्रवृत्तियों की जानकारी केवल बातचीत से मिलती है, और आवेदन फ़ॉर्म समझना कठिन होता है।'
                : 'Students often find scholarships through word of mouth, and forms are hard to follow.'}
            </p>
          </div>

          {/* Part A: What research says (3 cited cards) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Stat 1 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-2xl sm:text-3xl font-black text-navy-800 dark:text-saffron-400 tracking-tight">
                  {lang === 'hi' ? '12.7 मिलियन+' : '12.7 million+'}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {lang === 'hi'
                    ? 'भारत के राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) पर हर शैक्षणिक वर्ष प्राप्त होने वाले छात्रवृत्ति आवेदन।'
                    : "Scholarship applications received on India's National Scholarship Portal every academic year."}
                </p>
              </div>
              <a
                href={wireUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-navy-700 dark:text-saffron-300 hover:underline leading-snug inline-flex items-start gap-1"
              >
                <Icon name="externalLink" className="w-3 h-3 mt-0.5 shrink-0" />
                <span>
                  {lang === 'hi'
                    ? 'राष्ट्रीय छात्रवृत्ति पोर्टल डेटा (MeitY), Protean eGov Technologies विज्ञप्ति में उद्धृत, 29 अप्रैल 2025'
                    : "National Scholarship Portal data (MeitY), cited in Protean eGov Technologies release, 29 Apr 2025"}
                </span>
              </a>
            </div>

            {/* Stat 2 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-2xl sm:text-3xl font-black text-navy-800 dark:text-saffron-400 tracking-tight">
                  70.9%
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {lang === 'hi'
                    ? 'सर्वेक्षण में शामिल 360 छात्रवृत्ति प्राप्तकर्ताओं में से इतने छात्रों ने इंटर्नशिप के अवसरों की चाह बताई।'
                    : 'Of 360 scholarship recipients surveyed said they want internship opportunities.'}
                </p>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {lang === 'hi'
                    ? '48.4% अपस्किलिंग चाहते हैं · 46.1% करियर मार्गदर्शन चाहते हैं'
                    : '48.4% want upskilling · 46.1% want career guidance'}
                </p>
                <p className="text-[10px] italic text-slate-500 dark:text-slate-400">
                  {lang === 'hi'
                    ? 'एक छात्रवृत्ति प्लेटफ़ॉर्म संचालक द्वारा किया गया सर्वेक्षण।'
                    : 'Survey by a scholarship platform operator.'}
                </p>
              </div>
              <a
                href={wireUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-navy-700 dark:text-saffron-300 hover:underline leading-snug inline-flex items-start gap-1"
              >
                <Icon name="externalLink" className="w-3 h-3 mt-0.5 shrink-0" />
                <span>
                  {lang === 'hi'
                    ? 'Protean eGov Technologies (Vidyasaarathi) छात्र सर्वेक्षण, 360 छात्रवृत्ति प्राप्तकर्ता, अप्रैल 2025'
                    : 'Protean eGov Technologies (Vidyasaarathi) student survey, 360 scholarship recipients, Apr 2025'}
                </span>
              </a>
            </div>

            {/* Stat 3 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-xl sm:text-2xl font-black text-navy-800 dark:text-saffron-400 tracking-tight">
                  {lang === 'hi' ? '102 छात्रों का सर्वेक्षण' : '102 students surveyed'}
                </div>
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {lang === 'hi'
                    ? 'बिहार, महाराष्ट्र, पंजाब और राजस्थान के वर्तमान व पूर्व छात्रवृत्ति प्राप्तकर्ता:'
                    : 'Current and former scholarship recipients in Bihar, Maharashtra, Punjab and Rajasthan:'}
                </p>
                <ul className="text-[11px] text-slate-700 dark:text-slate-200 space-y-1 list-disc pl-4 leading-snug">
                  <li>
                    {lang === 'hi'
                      ? 'अधिकांश ने शिक्षकों, दोस्तों या समुदाय से अनौपचारिक रूप से छात्रवृत्तियों के बारे में सुना'
                      : 'Most heard about scholarships informally from teachers, friends, or their community'}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? 'कुछ को कॉलेज पहुंचने के बाद ही इन अवसरों की जानकारी मिली'
                      : 'Some learned about them only after reaching college'}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? 'आवेदन फ़ॉर्म अक्सर स्थानीय भाषाओं में नहीं होते हैं'
                      : 'Application forms are often not in local languages'}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? 'आवेदन में मदद के लिए छात्र कॉमन सर्विस सेंटर या साइबर कैफे पर निर्भर रहते हैं'
                      : 'Students rely on Common Services Centres or cyber cafes for help with applications'}
                  </li>
                </ul>
              </div>
              <a
                href={idrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-navy-700 dark:text-saffron-300 hover:underline leading-snug inline-flex items-start gap-1"
              >
                <Icon name="externalLink" className="w-3 h-3 mt-0.5 shrink-0" />
                <span>
                  {lang === 'hi'
                    ? 'Youth Dreamers Foundation सर्वेक्षण (2023), India Development Review में प्रकाशित'
                    : 'Youth Dreamers Foundation survey (2023), reported by India Development Review'}
                </span>
              </a>
            </div>
          </div>

          {/* Part B: Avsar today (live computed chips) */}
          {stats && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-navy-800 dark:text-slate-200">
                {lang === 'hi' ? 'आज का अवसर (हमारे लाइव डेटा से)' : 'Avsar today (live from our data)'}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-navy-50 dark:bg-navy-950 border border-navy-200 dark:border-navy-800 text-xs font-semibold text-navy-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="font-black text-saffron-600 dark:text-saffron-400">{stats.total}</span>
                  <span>{lang === 'hi' ? 'सूचीबद्ध अवसर' : 'Opportunities listed'}</span>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-navy-50 dark:bg-navy-950 border border-navy-200 dark:border-navy-800 text-xs font-semibold text-navy-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="font-black text-saffron-600 dark:text-saffron-400">{stats.categories}</span>
                  <span>{lang === 'hi' ? 'श्रेणियां' : 'Categories'}</span>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <span className="font-black text-emerald-700 dark:text-emerald-400">{stats.officialCount}</span>
                  <span>{lang === 'hi' ? 'आधिकारिक स्रोत' : 'Official source'}</span>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <span className="font-black text-emerald-700 dark:text-emerald-400">{stats.openCount}</span>
                  <span>{lang === 'hi' ? 'वर्तमान में खुले' : 'Currently open'}</span>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-saffron-50 dark:bg-saffron-950/50 border border-saffron-200 dark:border-saffron-800 text-xs font-bold text-saffron-800 dark:text-saffron-300 flex items-center gap-1.5">
                  <Icon name="languages" className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'हिन्दी + अंग्रेज़ी' : 'Hindi + English'}</span>
                </div>
              </div>
            </div>
          )}

          {/* One-line honest attribution footnote */}
          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/70">
            {lang === 'hi'
              ? 'बाहरी आंकड़े उद्धृत स्रोतों से लिए गए हैं, न कि अवसर के अपने सर्वेक्षण से।'
              : "External statistics are from the cited sources, not from Avsar's own survey."}
          </p>
        </section>
      );
    }


    // Landing Page View (Pre-Login) with Global Search Bar & Grouped Sections
