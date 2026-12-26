import React, { useState, useMemo } from 'react';
import { I18N } from '../data/i18n';
import { Icon } from './Icons';
import { WhyAvsarSection } from './WhyAvsarSection';
import { FilterChipsBar, SearchEmptyState } from './SearchAndFilters';
import { ExamsPredictorSection } from './Predictors';
import { OpportunityCard } from './OpportunityCard';
import { getRegistrationStatus, computeClosingInDays, getItemCost } from '../utils/dates';
import { searchOpportunity } from '../utils/search';

    export function LandingPageView({
      lang,
      onOpenAuth,
      opportunities,
      onSelectPreview,
      searchQuery,
      setSearchQuery,
      activeSectionTab,
      setActiveSectionTab,
      filterDeadlineSoon,
      setFilterDeadlineSoon,
      filterFreeOnly,
      setFilterFreeOnly,
      filterVerifiedOnly,
      setFilterVerifiedOnly,
      onResetFilters,
      onNavigateToNotice,
      onOpenEligibility,
      onOpenHowWeVerify,
      onOpenReportIssue,
      reportedMap,
      eligibilityProfile,
      showExpired = false,
      setShowExpired
    }) {
      const t = I18N[lang];
      const l = t.landing;
      const [showHomePredictor, setShowHomePredictor] = useState(true);

      const isSearchActive = Boolean((searchQuery && searchQuery.trim()) || activeSectionTab !== 'all' || filterDeadlineSoon || filterFreeOnly || filterVerifiedOnly || showExpired);

      // Filtered items based on search and chips
      const filteredOpportunities = useMemo(() => {
        return opportunities.filter(op => {
          const reg = getRegistrationStatus(op);
          if (!showExpired && reg.isClosed) return false;

          // Section filter
          if (activeSectionTab === 'exams' && op.category !== 'Exams') return false;
          if (activeSectionTab === 'scholarships' && op.category !== 'Scholarships' && op.category !== 'Essential Portals') return false;
          if (activeSectionTab === 'skills' && op.category !== 'Skill Programmes') return false;
          if (activeSectionTab === 'apprenticeships' && op.category !== 'Apprenticeships & Internships') return false;

          // Condition filters
          if (filterDeadlineSoon) {
            const days = computeClosingInDays(op);
            if (days === null || days < 0 || days > 30) return false;
          }
          if (filterFreeOnly) {
            const cost = getItemCost(op);
            if (cost !== 'free') return false;
          }
          if (filterVerifiedOnly) {
            if (op.trust_badge !== 'Official source') return false;
          }

          // Search query
          if (searchQuery && searchQuery.trim()) {
            const res = searchOpportunity(op, searchQuery);
            if (!res.matches) return false;
          }

          return true;
        });
      }, [opportunities, searchQuery, activeSectionTab, filterDeadlineSoon, filterFreeOnly, filterVerifiedOnly, showExpired]);

      // Category counts
      const counts = useMemo(() => {
        const c = { all: 0, exams: 0, scholarships: 0, skills: 0, apprenticeships: 0, deadlineSoon: 0, freeOnly: 0, verifiedOnly: 0, expiredCount: 0 };
        opportunities.forEach(o => {
          const isClosed = getRegistrationStatus(o).isClosed;
          if (isClosed) c.expiredCount++;
          if (!showExpired && isClosed) return;
          c.all++;
          if (o.category === 'Exams') c.exams++;
          if (o.category === 'Scholarships' || o.category === 'Essential Portals') c.scholarships++;
          if (o.category === 'Skill Programmes') c.skills++;
          if (o.category === 'Apprenticeships & Internships') c.apprenticeships++;
          const d = computeClosingInDays(o);
          if (d !== null && d >= 0 && d <= 30) c.deadlineSoon++;
          if (getItemCost(o) === 'free') c.freeOnly++;
          if (o.trust_badge === 'Official source') c.verifiedOnly++;
        });
        return c;
      }, [opportunities, showExpired]);

      // Landing section definitions (hide expired by default)
      const visibleOps = opportunities.filter(o => showExpired || !getRegistrationStatus(o).isClosed);
      const examItems = visibleOps.filter(o => o.category === 'Exams');
      const schItems = visibleOps.filter(o => o.category === 'Scholarships');
      const skillItems = visibleOps.filter(o => o.category === 'Skill Programmes');
      const apprItems = visibleOps.filter(o => o.category === 'Apprenticeships & Internships');

      const landingSections = [
        {
          id: 'exams',
          title: lang === 'hi' ? 'प्रतियोगी एवं प्रवेश परीक्षाएं' : 'Competitive & Entrance Exams',
          icon: 'bookOpen',
          count: examItems.length,
          overview: lang === 'hi' 
            ? 'इंजीनियरिंग, मेडिकल, शोध व सैन्य विद्यालयों की राष्ट्रीय प्रवेश परीक्षाएं।' 
            : 'National admission gateways for Engineering, Medical, Teaching & Military academies.',
          samples: examItems.slice(0, 3)
        },
        {
          id: 'scholarships',
          title: lang === 'hi' ? 'सत्यापित राष्ट्रीय छात्रवृत्तियां' : 'Verified National Scholarships',
          icon: 'award',
          count: schItems.length,
          overview: lang === 'hi' 
            ? 'बिना किसी दलाल के सीधे बैंक खाते में प्रत्यक्ष लाभ अंतरण (DBT) छात्रवृत्तियां।' 
            : 'Direct Benefit Transfer (DBT) fee waivers and maintenance allowances with ₹0 fees.',
          samples: schItems.slice(0, 3)
        },
        {
          id: 'skills',
          title: lang === 'hi' ? 'निःशुल्क कौशल कार्यक्रम' : 'Free Skill Programmes',
          icon: 'sparkles',
          count: skillItems.length,
          overview: lang === 'hi' 
            ? 'आईआईटी एवं केंद्र सरकार द्वारा 100% मुफ्त ऑनलाइन कोर्स एवं क्रेडिट ट्रांसफर।' 
            : 'Zero-tuition government skilling pathways from IITs, IISc & Skill India Digital Hub.',
          samples: skillItems.slice(0, 2)
        },
        {
          id: 'apprenticeships',
          title: lang === 'hi' ? 'शिक्षुता एवं इंटर्नशिप' : 'Apprenticeships & Internships',
          icon: 'briefcase',
          count: apprItems.length,
          overview: lang === 'hi' 
            ? 'शीर्ष 500 कंपनियों में मासिक वजीफे (₹9,000/माह) के साथ व्यावहारिक कार्य अनुभव।' 
            : 'Earn while you learn with government-guaranteed DBT stipends in Top 500 corporate firms.',
          samples: apprItems.slice(0, 3)
        }
      ];

      return (
        <div className="space-y-12 animate-fadeIn pb-12">
          {/* Hero Section */}
          <section className="relative rounded-2xl bg-gradient-to-b from-navy-900 via-navy-950 to-slate-950 text-white p-7 sm:p-12 border border-navy-800 shadow-xl overflow-hidden text-center">
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              <div className="absolute -top-12 -left-12 w-80 h-80 rounded-full bg-saffron-500/15 blur-3xl animate-blob-1" />
              <div className="absolute -bottom-12 -right-12 w-80 h-80 rounded-full bg-emerald-500/15 blur-3xl animate-blob-2" />
            </div>

            <div className="relative z-10 max-w-3xl mx-auto space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/20 text-slate-200">
                <span className="w-2 h-2 rounded-full bg-saffron-400" />
                <span>{l.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                <span className="text-tricolour-soft">
                  {l.headline}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto">
                {l.subheadline}
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-6 py-3 rounded-xl font-extrabold text-sm text-navy-950 bg-saffron-500 hover:bg-saffron-400 shadow-lg shadow-saffron-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  {l.loginBtn}
                </button>

                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-white/10 hover:bg-white/20 border border-white/25 transition-all backdrop-blur-xs flex items-center gap-2"
                >
                  <Icon name="sparkles" className="w-4 h-4 text-emerald-400" />
                  <span>{l.demoBtn}</span>
                </button>
              </div>

              <p className="text-xs text-slate-400 font-mono">
                {l.demoSubtext}
              </p>

              {/* SEARCH BAR (Hero / Landing) */}
              <div className="pt-4 max-w-2xl mx-auto">
                <div className="relative flex items-center">
                  <div className="absolute left-4 pointer-events-none text-slate-400">
                    <Icon name="search" className="w-5 h-5 text-saffron-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={lang === 'hi' ? 'खोजें: JEE, छात्रा छात्रवृत्ति, फ्री कोडिंग, PM इंटर्नशिप...' : 'Search JEE, scholarships for girls, free coding, PM Internship...'}
                    className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-white/15 dark:bg-slate-900/80 border border-white/20 dark:border-slate-700 text-white placeholder:text-slate-400 text-sm focus:outline-hidden focus:ring-2 focus:ring-saffron-400 backdrop-blur-md shadow-lg"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3.5 p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                      title="Clear search"
                    >
                      <Icon name="x" className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Popular Suggested Search Pills */}
                <div className="pt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
                  <span className="text-slate-400 text-[11px] font-semibold">
                    {lang === 'hi' ? 'सुझाव:' : 'Popular:'}
                  </span>
                  {['JEE', 'scholarship for girls', 'free coding course', 'PM Internship', 'SWAYAM'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSearchQuery(s)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15 transition-all hover:scale-105"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Why Avsar Section (Research + Live Data Overview) */}
          <WhyAvsarSection opportunities={opportunities} lang={lang} />

          {/* IF SEARCH IS ACTIVE: SHOW GROUPED SEARCH RESULTS */}
          {isSearchActive ? (
            <div className="space-y-6">
              {/* Search results banner & reset controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                  <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                    <Icon name="search" className="w-5 h-5 text-saffron-500" />
                    <span>
                      {searchQuery ? `${lang === 'hi' ? 'खोज परिणाम:' : 'Search results for'} "${searchQuery}"` : (lang === 'hi' ? 'फ़िल्टर किए गए अवसर' : 'Filtered Opportunities')}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {filteredOpportunities.length} {lang === 'hi' ? 'अवसर मिले · पात्रता जांचने हेतु किसी भी कार्ड पर क्लिक करें' : 'opportunities found · Click any card to preview & verify eligibility'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onResetFilters}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
                >
                  ← {lang === 'hi' ? 'अवलोकन पर वापस जाएं' : 'Back to Overview'}
                </button>
              </div>

              {/* Filter Chips Bar */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <FilterChipsBar
                  activeSectionTab={activeSectionTab}
                  setActiveSectionTab={setActiveSectionTab}
                  filterDeadlineSoon={filterDeadlineSoon}
                  setFilterDeadlineSoon={setFilterDeadlineSoon}
                  filterFreeOnly={filterFreeOnly}
                  setFilterFreeOnly={setFilterFreeOnly}
                  filterVerifiedOnly={filterVerifiedOnly}
                  setFilterVerifiedOnly={setFilterVerifiedOnly}
                  showExpired={showExpired}
                  setShowExpired={setShowExpired}
                  counts={counts}
                  onResetFilters={onResetFilters}
                  isLoggedIn={false}
                  lang={lang}
                />
              </div>

              {/* Grouped results or empty state */}
              {filteredOpportunities.length === 0 ? (
                <SearchEmptyState
                  query={searchQuery}
                  onSelectSuggestion={(s) => setSearchQuery(s)}
                  onResetFilters={onResetFilters}
                  lang={lang}
                />
              ) : (
                <div className="space-y-8">
                  {/* When activeSectionTab === 'all', group into the 4 sections */}
                  {activeSectionTab === 'all' ? (
                    landingSections.map(sec => {
                      const secMatches = filteredOpportunities.filter(o => {
                        if (sec.id === 'exams') return o.category === 'Exams';
                        if (sec.id === 'scholarships') return o.category === 'Scholarships' || o.category === 'Essential Portals';
                        if (sec.id === 'skills') return o.category === 'Skill Programmes';
                        if (sec.id === 'apprenticeships') return o.category === 'Apprenticeships & Internships';
                        return false;
                      });

                      if (secMatches.length === 0) return null;

                      return (
                        <div key={sec.id} className="space-y-4">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-2.5">
                              <div className="p-2 rounded-xl bg-navy-50 dark:bg-navy-950 text-navy-800 dark:text-navy-200 border border-navy-200 dark:border-navy-800">
                                <Icon name={sec.icon} className="w-5 h-5 text-saffron-500" />
                              </div>
                              <div>
                                <h3 className="font-extrabold text-lg text-navy-900 dark:text-white">
                                  {sec.title}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {sec.overview}
                                </p>
                              </div>
                            </div>
                            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-navy-100 text-navy-800 dark:bg-navy-950 dark:text-navy-200 border border-navy-200 dark:border-navy-800 shrink-0">
                              {secMatches.length} {lang === 'hi' ? 'अवसर' : secMatches.length === 1 ? 'Opportunity' : 'Opportunities'}
                            </span>
                          </div>

                          {/* Exam Predictors (JEE Main & NEET UG) inside Exams Section */}
                          {sec.id === 'exams' && (
                            <div className="mb-2">
                              <ExamsPredictorSection
                                lang={lang}
                                userCategory="General"
                                defaultExam="jee"
                                onOpenAuth={onOpenAuth}
                              />
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {secMatches.map(op => (
                              <OpportunityCard
                                key={op.id}
                                item={op}
                                lang={lang}
                                userProfile={eligibilityProfile && eligibilityProfile.isSet ? eligibilityProfile : null}
                                searchQuery={searchQuery}
                                onOpenEligibility={onOpenEligibility}
                                onOpenHowWeVerify={onOpenHowWeVerify}
                                onOpenReportIssue={onOpenReportIssue}
                                isReported={Boolean(reportedMap && reportedMap[op.id])}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    /* Specific section selected */
                    <div className="space-y-6">
                      {activeSectionTab === 'exams' && (
                        <div className="mb-2">
                          <ExamsPredictorSection
                            lang={lang}
                            userCategory="General"
                            defaultExam="jee"
                            onOpenAuth={onOpenAuth}
                          />
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {filteredOpportunities.map(op => (
                          <OpportunityCard
                            key={op.id}
                            item={op}
                            lang={lang}
                            userProfile={eligibilityProfile && eligibilityProfile.isSet ? eligibilityProfile : null}
                            searchQuery={searchQuery}
                            onOpenEligibility={onOpenEligibility}
                            onOpenHowWeVerify={onOpenHowWeVerify}
                            onOpenReportIssue={onOpenReportIssue}
                            isReported={Boolean(reportedMap && reportedMap[op.id])}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* DEFAULT LANDING PAGE: Problem/Solution, 4 Section Cards, Trust Strip */
            <>
              {/* Problem -> Solution Section */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center font-bold">
                    <Icon name="alertTriangle" className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-extrabold text-navy-900 dark:text-white">
                    {l.problemTitle}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    {l.problemDesc}
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold">
                    <Icon name="checkCircle" className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-extrabold text-navy-900 dark:text-white">
                    {l.solutionTitle}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    {l.solutionDesc}
                  </p>
                </div>
              </section>

              {/* FEATURED: Rank / Percentile Predictor Card on Home Page */}
              <section className="space-y-4">
                <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-indigo-950 text-white shadow-xl border border-navy-700/60 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-saffron-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-saffron-500/20 text-saffron-300 border border-saffron-500/30">
                        <Icon name="award" className="w-4 h-4 text-saffron-400" />
                        <span>{lang === 'hi' ? 'नया इंटरएक्टिव टूल · 2026/2025 विश्लेषण' : 'New Interactive Simulator · 2026/2025 Analysis'}</span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                        {lang === 'hi' ? 'रैंक / पर्सेंटाइल प्रेडिक्टर (Rank / Percentile Predictor)' : 'Rank / Percentile Predictor'}
                      </h2>
                      <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                        {lang === 'hi'
                          ? 'JEE Main (300 अंक) एवं NEET UG (720 अंक) में अपने संभावित अंकों से अपेक्षित पर्सेंटाइल व ऑल इंडिया रैंक (AIR) का अनुमान लगाएं। वास्तविक NTA शिफ्ट कठिनाई स्तरों पर आधारित।'
                          : 'Estimate your expected percentile and All India Rank (AIR) from your practice scores in JEE Main (out of 300) and NEET UG (out of 720). Benchmarked against real NTA shift difficulty levels.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowHomePredictor(!showHomePredictor)}
                        className="px-5 py-3 rounded-xl bg-saffron-500 hover:bg-saffron-400 text-navy-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-saffron-500/30 transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <Icon name="sparkles" className="w-4 h-4" />
                        <span>{showHomePredictor ? (lang === 'hi' ? 'प्रेडिक्टर समेटें' : 'Collapse Simulator') : (lang === 'hi' ? 'प्रेडिक्टर खोलें' : 'Open Simulator')}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {showHomePredictor && (
                  <div id="landing-predictor-simulator">
                    <ExamsPredictorSection
                      lang={lang}
                      userCategory="General"
                      defaultExam="jee"
                      onOpenAuth={onOpenAuth}
                    />
                  </div>
                )}
              </section>

              {/* 4 Section Cards with 2-line overview, samples & count badge */}
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">
                      {l.exploreCategories}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {l.cardsPreviewPrompt}
                    </p>
                  </div>
                  {typeof setShowExpired === 'function' && (
                    <button
                      type="button"
                      onClick={() => setShowExpired(!showExpired)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all self-start sm:self-auto cursor-pointer ${
                        showExpired
                          ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 border-slate-700'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <Icon name="clock" className="w-3.5 h-3.5" />
                      <span>{lang === 'hi' ? 'समाप्त दिखाएं' : 'Show expired'}</span>
                      <span className="text-[10px] opacity-75">({counts.expiredCount || 0})</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {landingSections.map((sec) => (
                    <div
                      key={sec.id}
                      className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:shadow-md transition-shadow relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-navy-50 dark:bg-navy-900/60 text-navy-700 dark:text-navy-300 flex items-center justify-center font-bold border border-navy-100 dark:border-navy-800">
                            <Icon name={sec.icon} className="w-6 h-6 text-saffron-500" />
                          </div>
                          <div>
                            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                              {sec.title}
                            </h3>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              {sec.count} {lang === 'hi' ? 'सत्यापित अवसर' : 'verified opportunities'}
                            </span>
                          </div>
                        </div>

                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-navy-100 text-navy-800 dark:bg-navy-950 dark:text-navy-200 border border-navy-200 dark:border-navy-800">
                          {sec.count}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                        {sec.overview}
                      </p>

                      {/* Sample listings */}
                      <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {lang === 'hi' ? 'प्रमुख उदाहरण:' : 'Sample Gateways:'}
                        </span>
                        <div className="space-y-1.5">
                          {sec.samples.map((item) => (
                            <div
                              key={item.id}
                              onClick={() => onSelectPreview && onSelectPreview(item)}
                              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-between gap-2 text-xs border border-slate-100 dark:border-slate-800"
                            >
                              <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                {lang === 'hi' && item.title_hi ? item.title_hi : item.title}
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (onOpenEligibility) onOpenEligibility(item);
                                  }}
                                  className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
                                >
                                  {t.eligibility?.buttonLabel || (lang === 'hi' ? 'क्या मैं पात्र हूँ?' : 'Am I eligible?')}
                                </button>
                                <span className="text-[11px] text-saffron-600 dark:text-saffron-400 font-bold">
                                  {lang === 'hi' ? 'विवरण →' : 'View →'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={onOpenAuth}
                          className="w-full py-2.5 rounded-xl text-xs font-bold text-center bg-slate-100 dark:bg-slate-800 hover:bg-saffron-500 hover:text-white dark:hover:bg-saffron-500 dark:hover:text-white text-slate-700 dark:text-slate-200 transition-all border border-slate-200 dark:border-slate-700"
                        >
                          {lang === 'hi' ? 'अपनी पात्रता जांचने हेतु साइन इन करें' : 'Sign In to Check Your Eligibility'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Trust Strip */}
              <section className="p-7 sm:p-8 rounded-2xl bg-gradient-to-r from-navy-950 via-slate-900 to-navy-950 text-white border border-navy-800 shadow-md">
                <div className="text-center max-w-xl mx-auto space-y-1 mb-6">
                  <h3 className="text-xl font-extrabold text-tricolour-soft">
                    {lang === 'hi' ? 'सत्यापित एवं पारदर्शी व्यवस्था' : 'Authentic, Zero-Mediation Architecture'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === 'hi' ? 'भारत के छात्रों को दलालों व फर्जी विज्ञापनों से बचाने हेतु' : 'Designed to protect Indian students from fake application portals & cyber café fraud'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {l.trustStrip.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                        <Icon name={item.icon} className="w-4 h-4" />
                      </div>
                      <h4 className="font-bold text-sm text-slate-200">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-normal">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* "Is this real?" Scam Checker Callout Card on Landing Page */}
              <section className="p-6 rounded-2xl bg-gradient-to-r from-navy-900 via-slate-900 to-navy-950 text-white border border-slate-700/60 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 text-left">
                  <div className="w-12 h-12 rounded-xl bg-saffron-500/20 text-saffron-400 flex items-center justify-center shrink-0">
                    <Icon name="shieldCheck" className="w-6 h-6" />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="font-extrabold text-white text-base flex items-center gap-2 flex-wrap">
                      <span>{lang === 'hi' ? 'व्हाट्सएप पर कोई संदिग्ध छात्रवृत्ति या नौकरी संदेश मिला?' : 'Got a suspicious WhatsApp scholarship or recruitment message?'}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500 text-white">
                        {lang === 'hi' ? 'नया सत्यापन' : 'Fraud Guard'}
                      </span>
                    </h4>
                    <p className="text-xs text-slate-300">
                      {lang === 'hi'
                        ? 'हमारे "क्या यह सच है?" विश्लेषक में पेस्ट करें और तुरंत फ़िशिंग लिंक, फ़र्ज़ी शुल्क और धोखाधड़ी की पहचान करें।'
                        : 'Paste it into our "Is this real?" analyzer to instantly detect registration fee scams, masked URLs, and fake notices.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToNotice && onNavigateToNotice()}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-saffron-500 hover:bg-saffron-600 text-white shadow-sm transition-all shrink-0 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Icon name="shieldCheck" className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'सत्यता जांचें →' : 'Check Authenticity Now →'}</span>
                </button>
              </section>
            </>
          )}
        </div>
      );
    }


    // Dashboard View (Post-Login) with Global Search, Grouped Sections, Filter Chips, Closing Soon & My Tracker Link
