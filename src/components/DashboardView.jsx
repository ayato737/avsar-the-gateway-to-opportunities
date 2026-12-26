import React, { useState, useMemo } from 'react';
import { I18N } from '../data/i18n';
import { Icon } from './Icons';
import { OfficialApplyAction } from './Badges';
import { FilterChipsBar, SearchEmptyState } from './SearchAndFilters';
import { ExamsPredictorSection } from './Predictors';
import { OpportunityCard } from './OpportunityCard';
import {
  evaluateMatch,
  EDU_LABELS_EN,
  EDU_LABELS_HI,
  STATE_LABELS_EN,
  STATE_LABELS_HI,
  GENDER_LABELS_EN,
  GENDER_LABELS_HI,
  INCOME_BANDS,
} from '../utils/eligibility';
import {
  computeClosingInDays,
  getRegistrationStatus,
  getItemCost,
  getUrgencyInfo,
  getOfficialSourceInfo,
  getGoogleCalendarUrl,
  downloadICS,
  downloadAllDeadlinesICS,
} from '../utils/dates';
import { searchOpportunity } from '../utils/search';

    export function DashboardView({
      currentUser,
      lang,
      opportunities,
      savedItems,
      toggleSave,
      checkedDocs,
      toggleDocCheck,
      onOpenAuth,
      onOpenReminder,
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
      showOnlyEligible,
      setShowOnlyEligible,
      showSavedOnly,
      setShowSavedOnly,
      onResetFilters,
      onOpenHowWeVerify,
      onOpenReportIssue,
      reportedMap,
      trackerData = {},
      onUpdateTrackerStatus,
      onNavigateToTracker,
      onNavigateToNotice,
      savedEstimates = [],
      onSaveEstimate,
      onDeleteEstimate,
      onOpenEligibility,
      showExpired = false,
      setShowExpired
    }) {
      const t = I18N[lang];
      const d = t.dashboard;
      const csText = t.closingSoon || {};

      const [sortBy, setSortBy] = useState('best_match');
      const [closingWindow, setClosingWindow] = useState(15); // 7, 15, or 30 days toggle

      // Compute match score and breakdown for each opportunity
      const rankedOpportunities = useMemo(() => {
        return opportunities.map(op => {
          const matchResult = evaluateMatch(op, currentUser, lang);
          const daysLeft = computeClosingInDays(op);
          const searchRes = searchOpportunity(op, searchQuery);

          return {
            op,
            matchResult,
            score: matchResult ? matchResult.score : 0,
            isEligible: matchResult ? matchResult.isEligible : false,
            daysLeft: daysLeft !== null ? daysLeft : 9999,
            searchMatches: searchRes.matches,
            searchScore: searchRes.score
          };
        });
      }, [opportunities, currentUser, lang, searchQuery]);

      // Category and filter counts
      const counts = useMemo(() => {
        const c = { 
          all: 0, 
          exams: 0, 
          scholarships: 0, 
          skills: 0, 
          apprenticeships: 0, 
          deadlineSoon: 0, 
          freeOnly: 0, 
          verifiedOnly: 0,
          eligibleOnly: 0,
          savedOnly: 0,
          expiredCount: 0
        };

        rankedOpportunities.forEach(r => {
          const o = r.op;
          const isClosed = getRegistrationStatus(o).isClosed;
          if (isClosed) c.expiredCount++;
          if (!showExpired && isClosed) return;
          c.all++;
          if (o.category === 'Exams') c.exams++;
          if (o.category === 'Scholarships' || o.category === 'Essential Portals') c.scholarships++;
          if (o.category === 'Skill Programmes') c.skills++;
          if (o.category === 'Apprenticeships & Internships') c.apprenticeships++;
          
          if (r.daysLeft <= 30 && r.daysLeft >= 0) c.deadlineSoon++;
          if (getItemCost(o) === 'free') c.freeOnly++;
          if (o.trust_badge === 'Official source') c.verifiedOnly++;
          if (r.isEligible) c.eligibleOnly++;
          if (savedItems && savedItems[o.id]) c.savedOnly++;
        });

        return c;
      }, [rankedOpportunities, savedItems, showExpired]);

      // Filter and sort display items for main feed
      const displayItems = useMemo(() => {
        let items = rankedOpportunities.filter(({ op, isEligible, daysLeft, searchMatches }) => {
          const regStatus = getRegistrationStatus(op);
          if (!showExpired && regStatus.isClosed) return false;

          // Bookmark filter
          if (showSavedOnly && !savedItems[op.id]) return false;

          // Eligibility filter
          if (showOnlyEligible && !isEligible) return false;

          // Section filter
          if (activeSectionTab === 'exams' && op.category !== 'Exams') return false;
          if (activeSectionTab === 'scholarships' && op.category !== 'Scholarships' && op.category !== 'Essential Portals') return false;
          if (activeSectionTab === 'skills' && op.category !== 'Skill Programmes') return false;
          if (activeSectionTab === 'apprenticeships' && op.category !== 'Apprenticeships & Internships') return false;

          // Condition filters
          if (filterDeadlineSoon && (daysLeft > 30 || daysLeft < 0)) return false;
          if (filterFreeOnly && getItemCost(op) !== 'free') return false;
          if (filterVerifiedOnly && op.trust_badge !== 'Official source') return false;

          // Search matches
          if (searchQuery && searchQuery.trim() && !searchMatches) return false;

          return true;
        });

        // Sorting
        return items.sort((a, b) => {
          if (sortBy === 'best_match') {
            if (b.score !== a.score) return b.score - a.score;
            return a.daysLeft - b.daysLeft;
          }
          if (sortBy === 'deadline') {
            return a.daysLeft - b.daysLeft;
          }
          if (sortBy === 'title') {
            return (a.op.title || '').localeCompare(b.op.title || '');
          }
          return 0;
        });
      }, [
        rankedOpportunities, 
        activeSectionTab, 
        searchQuery, 
        showSavedOnly, 
        showOnlyEligible, 
        filterDeadlineSoon, 
        filterFreeOnly, 
        filterVerifiedOnly, 
        showExpired,
        sortBy, 
        savedItems
      ]);

      // Dedicated Closing Soon Items:
      // Show ONLY items matching the logged-in user's profile (isEligible === true)
      // that are active and close within 7 / 15 / 30 days (toggle)
      const eligibleItemsWithDeadlines = useMemo(() => {
        return rankedOpportunities
          .filter(r => r.isEligible && !getRegistrationStatus(r.op).isClosed && r.daysLeft !== null && r.daysLeft >= 0 && r.daysLeft <= 30)
          .sort((a, b) => a.daysLeft - b.daysLeft);
      }, [rankedOpportunities]);

      const count7d = useMemo(() => eligibleItemsWithDeadlines.filter(r => r.daysLeft <= 7).length, [eligibleItemsWithDeadlines]);
      const count15d = useMemo(() => eligibleItemsWithDeadlines.filter(r => r.daysLeft <= 15).length, [eligibleItemsWithDeadlines]);
      const count30d = useMemo(() => eligibleItemsWithDeadlines.filter(r => r.daysLeft <= 30).length, [eligibleItemsWithDeadlines]);

      const closingSoonDisplayItems = useMemo(() => {
        return eligibleItemsWithDeadlines.filter(r => r.daysLeft <= closingWindow);
      }, [eligibleItemsWithDeadlines, closingWindow]);

      // Metrics calculation
      const fullyEligibleCount = rankedOpportunities.filter(r => r.isEligible).length;
      const savedCount = Object.values(savedItems || {}).filter(Boolean).length;
      const urgentCount = counts.deadlineSoon;

      // Section groups configuration
      const dashboardSections = [
        {
          id: 'exams',
          titleEn: 'Competitive & Entrance Exams',
          titleHi: 'प्रतियोगी एवं प्रवेश परीक्षाएं',
          descEn: 'National admission gates for Engineering, Medical, Teaching & Defense',
          descHi: 'इंजीनियरिंग, मेडिकल, शोध व रक्षा अकादमियों की राष्ट्रीय प्रवेश परीक्षाएं',
          icon: 'bookOpen',
          filterFn: (op) => op.category === 'Exams'
        },
        {
          id: 'scholarships',
          titleEn: 'Verified National Scholarships & Portals',
          titleHi: 'सत्यापित राष्ट्रीय छात्रवृत्तियां एवं पोर्टल',
          descEn: 'Direct Benefit Transfer (DBT) fee waivers and central student schemes',
          descHi: 'प्रत्यक्ष लाभ अंतरण (DBT) छात्रवृत्तियां एवं केंद्र सरकार के छात्र पोर्टल',
          icon: 'award',
          filterFn: (op) => op.category === 'Scholarships' || op.category === 'Essential Portals'
        },
        {
          id: 'skills',
          titleEn: 'Free Government Skill Programmes',
          titleHi: 'निःशुल्क सरकारी कौशल कार्यक्रम',
          descEn: 'IIT & ministry backed certificate courses and digital skills',
          descHi: 'आईआईटी, आईआईएससी और कौशल विकास मंत्रालय द्वारा संचालित मुफ्त कोर्स',
          icon: 'sparkles',
          filterFn: (op) => op.category === 'Skill Programmes'
        },
        {
          id: 'apprenticeships',
          titleEn: 'Stipend Apprenticeships & Internships',
          titleHi: 'वजीफा शिक्षुता एवं इंटर्नशिप',
          descEn: 'Direct industry training with guaranteed monthly allowances in top firms',
          descHi: 'शीर्ष कंपनियों में मासिक भत्ते के साथ व्यावहारिक कार्य अनुभव',
          icon: 'briefcase',
          filterFn: (op) => op.category === 'Apprenticeships & Internships'
        }
      ];

      return (
        <div className="space-y-6 animate-fadeIn pb-12">
          {/* Greeting Card with Student Profile Summary */}
          <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-navy-900 via-navy-850 to-slate-900 text-white border border-navy-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-slate-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>{d.profileTag}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {lang === 'hi' ? d.namaste : d.greeting}{' '}
                <span className="text-tricolour-soft">
                  {currentUser?.name || (lang === 'hi' ? 'प्रिय छात्र' : 'Student')}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                {(lang === 'hi' ? EDU_LABELS_HI[currentUser?.educationLevel] : EDU_LABELS_EN[currentUser?.educationLevel]) || currentUser?.educationLevel || 'Class 12'}
                {' · '}
                <span className="capitalize">{currentUser?.category || 'General'}</span>
                {' · '}
                <span>{(lang === 'hi' ? STATE_LABELS_HI[currentUser?.state] : STATE_LABELS_EN[currentUser?.state]) || currentUser?.state || 'Delhi'}</span>
                {' · '}
                <span>{(lang === 'hi' ? GENDER_LABELS_HI[currentUser?.gender] : GENDER_LABELS_EN[currentUser?.gender]) || currentUser?.gender || (lang === 'hi' ? 'अन्य' : 'Not set')}</span>
                {' · '}
                <span>{currentUser?.age || 18} {lang === 'hi' ? 'वर्ष' : 'yrs'}</span>
                {' · '}
                <span className="text-emerald-400 font-semibold">
                  {INCOME_BANDS[currentUser?.incomeRange]?.[lang === 'hi' ? 'hi' : 'en'] || (lang === 'hi' ? '₹1.5–2.5 लाख' : '₹1.5–2.5 Lakh/yr')}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
              {onNavigateToTracker && (
                <button
                  type="button"
                  onClick={onNavigateToTracker}
                  className="px-3.5 py-2.5 rounded-xl font-bold text-xs bg-saffron-500 hover:bg-saffron-600 text-white transition-all flex items-center gap-1.5 shadow-sm"
                  title={lang === 'hi' ? 'आवेदन ट्रैकर खोलें' : 'Open Application Tracker'}
                >
                  <Icon name="bookmark" className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'आवेदन ट्रैकर' : 'Application Tracker'}</span>
                </button>
              )}

              {onNavigateToNotice && (
                <button
                  type="button"
                  onClick={onNavigateToNotice}
                  className="px-3.5 py-2.5 rounded-xl font-bold text-xs bg-emerald-700 hover:bg-emerald-600 text-white transition-all flex items-center gap-1.5 shadow-sm"
                  title={lang === 'hi' ? 'संदेहास्पद परिपत्र व फ़र्ज़ी संदेश जांचें' : 'Check suspicious notices & verify authenticity'}
                >
                  <Icon name="shieldCheck" className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{lang === 'hi' ? 'परिपत्र जांच' : 'Check Notice'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3.5 py-2.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center gap-1.5 backdrop-blur-xs"
              >
                <Icon name="edit" className="w-3.5 h-3.5 text-saffron-400" />
                <span>{d.editProfile}</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                <span className="text-xs font-bold uppercase tracking-wider">{d.matchedCount}</span>
                <Icon name="checkCircle" className="w-4 h-4" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {fullyEligibleCount}
              </div>
              <p className="text-[11px] text-slate-500">
                {lang === 'hi' ? 'आपकी योग्यता अनुसार' : 'Based on your criteria'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
                <span className="text-xs font-bold uppercase tracking-wider">{d.urgentDeadlines}</span>
                <Icon name="calendar" className="w-4 h-4" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {urgentCount}
              </div>
              <p className="text-[11px] text-slate-500">
                {lang === 'hi' ? 'आवेदन शीघ्र करें' : 'Expiring this month'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-saffron-600 dark:text-saffron-400">
                <span className="text-xs font-bold uppercase tracking-wider">{d.savedItemsCount}</span>
                <Icon name="starFilled" className="w-4 h-4" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {savedCount}
              </div>
              <p className="text-[11px] text-slate-500">
                {lang === 'hi' ? 'सहेजी गई सूची' : 'Bookmarked by you'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-navy-600 dark:text-slate-300">
                <span className="text-xs font-bold uppercase tracking-wider">{d.totalVerified}</span>
                <Icon name="shieldCheck" className="w-4 h-4" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {opportunities.length}
              </div>
              <p className="text-[11px] text-slate-500">
                {lang === 'hi' ? 'राष्ट्रीय अवसर पोर्टल' : 'Official statutory sources'}
              </p>
            </div>
          </div>

          {/* CLOSING SOON SECTION (Dedicated Widget with 7 / 15 / 30 Days Toggle) */}
          <div 
            id="closing-soon-section"
            className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5"
          >
            {/* Section Header with 7d / 15d / 30d Toggle & Calendar Sync Action */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-saffron-50 dark:bg-saffron-950/60 text-saffron-600 dark:text-saffron-400 flex items-center justify-center shrink-0 border border-saffron-200 dark:border-saffron-800 shadow-xs">
                  <Icon name="bell" className="w-5 h-5 text-saffron-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-extrabold text-navy-900 dark:text-white">
                      {csText.title || (lang === 'hi' ? 'शीघ्र समाप्त होने वाले अवसर: प्राथमिकता समय-सीमाएं' : 'Closing Soon: High-Priority Deadlines')}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-saffron-100 text-saffron-800 dark:bg-saffron-950 dark:text-saffron-300 border border-saffron-300 dark:border-saffron-800">
                      {closingSoonDisplayItems.length} {lang === 'hi' ? 'सक्रिय समय-सीमा' : closingSoonDisplayItems.length === 1 ? 'Deadline' : 'Deadlines'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {csText.subtitle || (lang === 'hi' ? 'आपकी प्रोफ़ाइल के अनुसार निकटवर्ती समय-सीमा वाले अवसर। पोर्टल बंद होने से पहले आवेदन पूर्ण करें।' : 'Matching opportunities with approaching deadlines for your profile. Apply before the portal closes.')}
                  </p>
                </div>
              </div>

              {/* 7d / 15d / 30d Toggle Pills & Calendar Export */}
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                {/* 7 / 15 / 30 Days Toggle Buttons */}
                <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setClosingWindow(7)}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                      closingWindow === 7
                        ? 'bg-saffron-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{csText.toggle7 || (lang === 'hi' ? '7 दिन' : '7 Days')}</span>
                    <span className={`text-[10px] px-1 rounded-full ${closingWindow === 7 ? 'bg-white/25 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                      {count7d}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setClosingWindow(15)}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                      closingWindow === 15
                        ? 'bg-saffron-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{csText.toggle15 || (lang === 'hi' ? '15 दिन' : '15 Days')}</span>
                    <span className={`text-[10px] px-1 rounded-full ${closingWindow === 15 ? 'bg-white/25 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                      {count15d}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setClosingWindow(30)}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                      closingWindow === 30
                        ? 'bg-saffron-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{csText.toggle30 || (lang === 'hi' ? '30 दिन' : '30 Days')}</span>
                    <span className={`text-[10px] px-1 rounded-full ${closingWindow === 30 ? 'bg-white/25 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                      {count30d}
                    </span>
                  </button>
                </div>

                {/* Calendar Sync Button */}
                {closingSoonDisplayItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => downloadAllDeadlinesICS(closingSoonDisplayItems, lang)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-navy-50 text-navy-800 dark:bg-navy-950 dark:text-navy-200 border border-navy-200 dark:border-navy-800 hover:bg-navy-100 dark:hover:bg-navy-900 transition-colors inline-flex items-center gap-1.5 shadow-xs"
                    title="Export study schedule calendar (.ics)"
                  >
                    <Icon name="calendar" className="w-3.5 h-3.5 text-saffron-500" />
                    <span>{csText.calendarSync || (lang === 'hi' ? 'कैलेंडर में जोड़ें (.ics)' : 'Sync to Calendar (.ics)')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Urgency Color-Code Legend Strip */}
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap text-[11px] p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] shrink-0">
                {lang === 'hi' ? 'समय-सीमा प्राथमिकता:' : 'Urgency scale:'}
              </span>
              <div className="flex items-center gap-1.5 font-bold text-red-600 dark:text-red-400">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                <span>{lang === 'hi' ? 'लाल (< 3 दिन): अति आवश्यक' : 'Red (< 3 days): Critical'}</span>
              </div>
              <div className="flex items-center gap-1.5 font-bold text-saffron-600 dark:text-saffron-400">
                <span className="w-2.5 h-2.5 rounded-full bg-saffron-500" />
                <span>{lang === 'hi' ? 'केसरिया (< 7 दिन): शीघ्र समाप्त' : 'Saffron (< 7 days): Closing Soon'}</span>
              </div>
              <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>{lang === 'hi' ? 'हरा (8-30 दिन): आगामी' : 'Green (8-30 days): Approaching'}</span>
              </div>
            </div>

            {/* Closing Soon Cards Grid or Friendly Empty State */}
            {closingSoonDisplayItems.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3 bg-slate-50/50 dark:bg-slate-900/40">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Icon name="checkCircle" className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm">
                    {csText.emptyTitle || (lang === 'hi' ? 'शीघ्र समाप्त होने वाला कोई अवसर नहीं' : 'No Matching Deadlines Closing Soon')}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {lang === 'hi' 
                      ? `आपकी प्रोफ़ाइल (${currentUser?.name || 'छात्र'}) के लिए अगले ${closingWindow} दिनों में कोई समय-सीमा समाप्त नहीं हो रही है।`
                      : `You have no eligible opportunities closing in the next ${closingWindow} days for your profile (${currentUser?.name || 'Student'}).`}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-center gap-2">
                  <span className="text-xs text-slate-400">
                    {csText.checkOtherWindow || (lang === 'hi' ? 'आगामी समय-सीमाएं देखने हेतु अवधि बदलें:' : 'Switch window to inspect upcoming deadlines:')}
                  </span>
                  {closingWindow !== 15 && (
                    <button
                      type="button"
                      onClick={() => setClosingWindow(15)}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-saffron-50 dark:bg-saffron-950/60 text-saffron-700 dark:text-saffron-300 border border-saffron-200 dark:border-saffron-800 hover:bg-saffron-100"
                    >
                      15 {lang === 'hi' ? 'दिन' : 'Days'} ({count15d})
                    </button>
                  )}
                  {closingWindow !== 30 && (
                    <button
                      type="button"
                      onClick={() => setClosingWindow(30)}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200"
                    >
                      30 {lang === 'hi' ? 'दिन' : 'Days'} ({count30d})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {closingSoonDisplayItems.map(({ op, daysLeft, matchResult, score }) => {
                  const urgency = getUrgencyInfo(daysLeft, lang);
                  const opTitle = lang === 'hi' && op.title_hi ? op.title_hi : op.title;
                  const dateText = op.key_dates?.registration_closes || op.key_dates?.central_schemes_close || op.date || 'Check portal';
                  const officialInfo = getOfficialSourceInfo(op);

                  return (
                    <div
                      key={op.id}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all ${urgency.borderClass} ${urgency.accentBg} shadow-xs space-y-3 flex flex-col justify-between`}
                    >
                      <div className="space-y-3">
                        {/* Top Badges: Category + Verified + Urgency Pill */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-navy-100 text-navy-800 dark:bg-navy-950 dark:text-navy-200 border border-navy-200 dark:border-navy-800">
                              {op.category}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              {getItemCost(op) === 'free' ? (lang === 'hi' ? 'निःशुल्क' : 'Free') : (lang === 'hi' ? 'शुल्क देय' : 'Paid Exam')}
                            </span>
                          </div>

                          {/* Urgency Pill: Red under 3d, Saffron under 7d, Green otherwise */}
                          <div className={`px-2.5 py-1 rounded-full text-xs font-black inline-flex items-center gap-1.5 ${urgency.badgeClass}`}>
                            <span className={`w-2 h-2 rounded-full ${urgency.dotClass}`} />
                            <span>{urgency.label}</span>
                          </div>
                        </div>

                        {/* Title & Organization */}
                        <div>
                          <h3 
                            onClick={() => {
                              const el = document.getElementById(op.id);
                              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                            className="text-base sm:text-lg font-black text-navy-900 dark:text-white hover:text-saffron-600 dark:hover:text-saffron-400 cursor-pointer transition-colors leading-snug"
                          >
                            {opTitle}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                            <span className="font-semibold">{officialInfo ? (lang === 'hi' ? officialInfo.sourceNameHi : officialInfo.sourceName) : 'Official Statutory Portal'}</span>
                            <span className="text-slate-300 dark:text-slate-700">·</span>
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-1">
                              <Icon name="shieldCheck" className="w-3.5 h-3.5" />
                              <span>{lang === 'hi' ? 'सत्यापित स्रोत' : 'Verified source'}</span>
                            </span>
                          </div>
                        </div>

                        {/* Why this matches badge strip */}
                        <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-1 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                              <Icon name="checkCircle" className="w-3.5 h-3.5" />
                              <span>{score}% {lang === 'hi' ? 'सटीक मिलान' : 'Profile Match'}</span>
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {currentUser?.name || 'Student'} ({currentUser?.educationLevel === '12th_pcm' ? '12th PCM' : currentUser?.educationLevel})
                            </span>
                          </div>
                          {matchResult?.whyMatches && matchResult.whyMatches.length > 0 && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                              {matchResult.whyMatches.slice(0, 3).join(' · ')}
                            </p>
                          )}
                        </div>

                        {/* Closing Date Callout */}
                        <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <Icon name="calendar" className="w-4 h-4 text-saffron-500 shrink-0" />
                          <span>
                            <strong className="text-slate-900 dark:text-white font-bold">
                              {lang === 'hi' ? 'पंजीकरण अंतिम तिथि:' : 'Registration Closes:'}
                            </strong>{' '}
                            <span className="font-semibold text-saffron-600 dark:text-saffron-400">{dateText}</span>
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons: Remind Me, Google Calendar, .ics, View Card, Apply */}
                      <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          {/* Remind me button */}
                          <button
                            type="button"
                            onClick={() => onOpenReminder && onOpenReminder(op)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-saffron-500 hover:bg-saffron-600 text-white shadow-xs transition-all inline-flex items-center gap-1.5"
                            title="Schedule 2-day reminder alert"
                          >
                            <Icon name="bell" className="w-3.5 h-3.5" />
                            <span>{csText.remindMe || (lang === 'hi' ? 'रिमाइंडर लगाएं' : 'Remind me')}</span>
                          </button>

                          {/* Quick Google Calendar link */}
                          <a
                            href={getGoogleCalendarUrl(op, lang)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition-colors shadow-xs"
                            title="Add to Google Calendar"
                          >
                            <Icon name="calendar" className="w-3.5 h-3.5 text-blue-500" />
                          </a>

                          {/* Quick .ics download button */}
                          <button
                            type="button"
                            onClick={() => downloadICS(op, lang)}
                            className="p-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition-colors shadow-xs"
                            title="Download .ics Calendar File"
                          >
                            <Icon name="download" className="w-3.5 h-3.5 text-saffron-500" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => onOpenEligibility && onOpenEligibility(op)}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-300 dark:border-emerald-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Icon name="userCheck" className="w-3.5 h-3.5" />
                            <span>{t.eligibility?.buttonLabel || (lang === 'hi' ? 'क्या मैं पात्र हूँ?' : 'Am I eligible?')}</span>
                          </button>

                          {/* View Card in Main Feed */}
                          <button
                            type="button"
                            onClick={() => {
                              const el = document.getElementById(op.id);
                              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                            className="text-xs font-bold text-navy-700 dark:text-slate-300 hover:text-saffron-600 dark:hover:text-saffron-400 transition-colors cursor-pointer"
                          >
                            {csText.viewCard || (lang === 'hi' ? 'कार्ड देखें' : 'View Card')}
                          </button>

                          {/* Apply on Official Portal (handles broken links & domain label) */}
                          <OfficialApplyAction
                            item={op}
                            regStatus={getRegistrationStatus(op)}
                            lang={lang}
                            compact={true}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SAVED PREDICTION ESTIMATES WIDGET */}
          {savedEstimates && savedEstimates.length > 0 && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-saffron-50 dark:bg-saffron-950/60 text-saffron-500">
                    <Icon name="bookmark" className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-navy-900 dark:text-white">
                      {lang === 'hi' ? 'सहेजे गए स्कोर एवं रैंक अनुमान' : 'Saved Rank & Percentile Estimates'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {lang === 'hi' ? 'आपकी प्रोफ़ाइल में सुरक्षित हालिया प्रिडिक्शन' : 'Your saved JEE Main & NEET UG simulated score predictions'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {savedEstimates.length} {lang === 'hi' ? 'अनुमान' : savedEstimates.length === 1 ? 'Estimate' : 'Estimates'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (setActiveSectionTab) setActiveSectionTab('exams');
                      const el = document.getElementById('jee-predictor-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    className="text-xs font-bold text-saffron-600 dark:text-saffron-400 hover:underline cursor-pointer"
                  >
                    {lang === 'hi' ? 'प्रिडिक्टर खोलें →' : 'Open Predictor →'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {savedEstimates.map((est) => (
                  <div
                    key={est.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        est.exam && est.exam.includes('JEE')
                          ? 'bg-saffron-100 text-saffron-800 dark:bg-saffron-950 dark:text-saffron-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}>
                        {est.exam}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 font-mono">{est.date}</span>
                        {onDeleteEstimate && (
                          <button
                            type="button"
                            onClick={() => onDeleteEstimate(est.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            title="Remove estimate"
                          >
                            <Icon name="x" className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-lg font-black text-navy-900 dark:text-white">
                        {est.resultValue}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        Score: <strong className="font-bold">{est.marks}/{est.outOf}</strong> ({est.difficulty})
                      </div>
                    </div>

                    {est.airText && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                        AIR: <strong className="text-navy-900 dark:text-white">{est.airText}</strong>
                      </div>
                    )}

                    {est.meaningZone && (
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400 pt-1 border-t border-slate-200/60 dark:border-slate-700/60 font-semibold truncate">
                        {est.meaningZone}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROMINENT SEARCH & FILTER BOX (Home / Dashboard) */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            {/* Search Input Bar */}
            <div className="relative flex items-center">
              <div className="absolute left-4 pointer-events-none text-slate-400">
                <Icon name="search" className="w-5 h-5 text-saffron-500" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'hi' ? 'परीक्षाएं, छात्रवृत्ति, कौशल, इंटर्नशिप खोजें (उदा. JEE, छात्राएं, कोडिंग)...' : 'Search exams, scholarships, skill programmes, apprenticeships (e.g. JEE, girls, coding)...'}
                className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-sm focus:outline-hidden focus:ring-2 focus:ring-saffron-500/50 focus:border-saffron-500 transition-all placeholder:text-slate-400 font-medium"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title="Clear search"
                >
                  <Icon name="x" className="w-4 h-4" />
                </button>
              ) : (
                <span className="absolute right-4 text-xs font-bold text-slate-400 font-mono hidden sm:block">
                  {displayItems.length} {lang === 'hi' ? 'अवसर' : 'matches'}
                </span>
              )}
            </div>

            {/* Popular Suggested Search Pills */}
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider shrink-0">
                {lang === 'hi' ? 'सुझाए गए विषय:' : 'Suggested:'}
              </span>
              {['JEE', 'scholarship for girls', 'free coding course', 'PM Internship', 'SWAYAM', 'Class 12 PCM'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSearchQuery(s)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all hover:scale-105 active:scale-95 ${
                    searchQuery.toLowerCase() === s.toLowerCase()
                      ? 'bg-saffron-500 text-white border-saffron-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-saffron-50 hover:text-saffron-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Filter Chips Bar */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <FilterChipsBar
                activeSectionTab={activeSectionTab}
                setActiveSectionTab={setActiveSectionTab}
                filterDeadlineSoon={filterDeadlineSoon}
                setFilterDeadlineSoon={setFilterDeadlineSoon}
                filterFreeOnly={filterFreeOnly}
                setFilterFreeOnly={setFilterFreeOnly}
                filterVerifiedOnly={filterVerifiedOnly}
                setFilterVerifiedOnly={setFilterVerifiedOnly}
                showOnlyEligible={showOnlyEligible}
                setShowOnlyEligible={setShowOnlyEligible}
                showSavedOnly={showSavedOnly}
                setShowSavedOnly={setShowSavedOnly}
                showExpired={showExpired}
                setShowExpired={setShowExpired}
                counts={counts}
                onResetFilters={onResetFilters}
                isLoggedIn={true}
                lang={lang}
              />
            </div>
          </div>

          {/* Results Header: Count & Sorting Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-1">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-medium">
              <span>
                {lang === 'hi' ? 'दिखाए जा रहे हैं:' : 'Showing:'}{' '}
                <strong className="text-slate-900 dark:text-white font-extrabold text-sm">
                  {displayItems.length}
                </strong>{' '}
                {lang === 'hi' ? 'अवसर' : displayItems.length === 1 ? 'opportunity' : 'opportunities'}
              </span>
              {searchQuery && (
                <span className="px-2 py-0.5 rounded-md bg-saffron-50 dark:bg-saffron-950/60 text-saffron-700 dark:text-saffron-300 border border-saffron-200 dark:border-saffron-800">
                  "{searchQuery}"
                </span>
              )}
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2 shrink-0">
              <label className="text-slate-500 font-semibold">
                {d.sortByLabel}
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:ring-1 focus:ring-saffron-500 cursor-pointer shadow-xs"
              >
                <option value="best_match">{d.sortBestMatch}</option>
                <option value="deadline">{d.sortDeadline}</option>
                <option value="title">{d.sortTitle}</option>
              </select>
            </div>
          </div>

          {/* OPPORTUNITIES RESULTS: GROUPED BY SECTION OR EMPTY STATE */}
          {displayItems.length === 0 ? (
            <SearchEmptyState
              query={searchQuery}
              onSelectSuggestion={(s) => setSearchQuery(s)}
              onResetFilters={onResetFilters}
              lang={lang}
            />
          ) : (
            <div className="space-y-8">
              {/* When activeSectionTab === 'all', group by the 4 primary sections */}
              {activeSectionTab === 'all' ? (
                dashboardSections.map(sec => {
                  const sectionItems = displayItems.filter(item => sec.filterFn(item.op));
                  if (sectionItems.length === 0) return null;

                  return (
                    <div key={sec.id} className="space-y-4">
                      {/* Section Header with Icon & Count Badge */}
                      <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-navy-50 dark:bg-navy-950 text-navy-800 dark:text-navy-200 border border-navy-200 dark:border-navy-800">
                            <Icon name={sec.icon} className="w-5 h-5 text-saffron-500" />
                          </div>
                          <div>
                            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">
                              {lang === 'hi' ? sec.titleHi : sec.titleEn}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {lang === 'hi' ? sec.descHi : sec.descEn}
                            </p>
                          </div>
                        </div>

                        <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-navy-100 text-navy-800 dark:bg-navy-950 dark:text-navy-200 border border-navy-200 dark:border-navy-800 shrink-0">
                          {sectionItems.length} {lang === 'hi' ? 'अवसर' : sectionItems.length === 1 ? 'Opportunity' : 'Opportunities'}
                        </span>
                      </div>

                      {/* Exam Predictors (JEE Main & NEET UG) inside Exams Section */}
                      {sec.id === 'exams' && (
                        <div className="space-y-4 mb-2">
                          {/* Rank / Percentile Predictor Card */}
                          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-indigo-950 text-white shadow-md border border-navy-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start sm:items-center gap-3.5">
                              <div className="w-11 h-11 rounded-2xl bg-saffron-500/20 border border-saffron-500/40 flex items-center justify-center text-saffron-400 shrink-0">
                                <Icon name="award" className="w-6 h-6" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="text-base sm:text-lg font-black text-white">
                                    {lang === 'hi' ? 'रैंक / पर्सेंटाइल प्रेडिक्टर' : 'Rank / Percentile Predictor'}
                                  </h3>
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-saffron-500 text-white">
                                    {currentUser?.stream?.toUpperCase() === 'PCB'
                                      ? (lang === 'hi' ? 'NEET UG प्राथमिकता (PCB)' : 'NEET UG Prioritized (PCB)')
                                      : currentUser?.stream?.toUpperCase() === 'PCM'
                                      ? (lang === 'hi' ? 'JEE Main प्राथमिकता (PCM)' : 'JEE Main Prioritized (PCM)')
                                      : (lang === 'hi' ? 'JEE Main & NEET UG' : 'JEE & NEET')}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-300 mt-1 max-w-xl">
                                  {lang === 'hi'
                                    ? 'NTA 2026/2025 के आधिकारिक शिफ्ट-वाइज़ नतीजों के आधार पर अपेक्षित पर्सेंटाइल, रैंक रेंज एवं कटऑफ का सटीक अनुमान लगाएं।'
                                    : 'Interactive simulator based on official 2026/2025 shift-wise results. Calculate expected percentile, category AIR range, and exam qualifying cutoffs.'}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div id="jee-predictor-section">
                            <ExamsPredictorSection
                              lang={lang}
                              currentUser={currentUser}
                              userCategory={currentUser?.category || 'General'}
                              onSaveEstimate={onSaveEstimate}
                            />
                          </div>
                        </div>
                      )}

                      {/* Section Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {sectionItems.map(({ op }) => (
                          <OpportunityCard
                            key={op.id}
                            item={op}
                            lang={lang}
                            userProfile={currentUser}
                            checkedDocs={checkedDocs}
                            toggleDocCheck={toggleDocCheck}
                            isSaved={!!savedItems[op.id] || Boolean(trackerData[op.id] && trackerData[op.id].status !== 'none')}
                            toggleSave={toggleSave}
                            onOpenReminder={onOpenReminder}
                            searchQuery={searchQuery}
                            onOpenHowWeVerify={onOpenHowWeVerify}
                            onOpenReportIssue={onOpenReportIssue}
                            isReported={Boolean(reportedMap && reportedMap[op.id])}
                            trackerStatus={trackerData[op.id]?.status}
                            onUpdateTrackerStatus={onUpdateTrackerStatus}
                            onOpenEligibility={onOpenEligibility}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                /* Single selected section */
                <div className="space-y-6">
                  {activeSectionTab === 'exams' && (
                    <div className="space-y-4 mb-2">
                      {/* Rank / Percentile Predictor Card */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-indigo-950 text-white shadow-md border border-navy-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start sm:items-center gap-3.5">
                          <div className="w-11 h-11 rounded-2xl bg-saffron-500/20 border border-saffron-500/40 flex items-center justify-center text-saffron-400 shrink-0">
                            <Icon name="award" className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base sm:text-lg font-black text-white">
                                {lang === 'hi' ? 'रैंक / पर्सेंटाइल प्रेडिक्टर' : 'Rank / Percentile Predictor'}
                              </h3>
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-saffron-500 text-white">
                                {currentUser?.stream?.toUpperCase() === 'PCB'
                                  ? (lang === 'hi' ? 'NEET UG प्राथमिकता (PCB)' : 'NEET UG Prioritized (PCB)')
                                  : currentUser?.stream?.toUpperCase() === 'PCM'
                                  ? (lang === 'hi' ? 'JEE Main प्राथमिकता (PCM)' : 'JEE Main Prioritized (PCM)')
                                  : (lang === 'hi' ? 'JEE Main & NEET UG' : 'JEE & NEET')}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 mt-1 max-w-xl">
                              {lang === 'hi'
                                ? 'NTA 2026/2025 के आधिकारिक शिफ्ट-वाइज़ नतीजों के आधार पर अपेक्षित पर्सेंटाइल, रैंक रेंज एवं कटऑफ का सटीक अनुमान लगाएं।'
                                : 'Interactive simulator based on official 2026/2025 shift-wise results. Calculate expected percentile, category AIR range, and exam qualifying cutoffs.'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div id="jee-predictor-section">
                        <ExamsPredictorSection
                          lang={lang}
                          currentUser={currentUser}
                          userCategory={currentUser?.category || 'General'}
                          onSaveEstimate={onSaveEstimate}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {displayItems.map(({ op }) => (
                      <OpportunityCard
                        key={op.id}
                        item={op}
                        lang={lang}
                        userProfile={currentUser}
                        checkedDocs={checkedDocs}
                        toggleDocCheck={toggleDocCheck}
                        isSaved={!!savedItems[op.id] || Boolean(trackerData[op.id] && trackerData[op.id].status !== 'none')}
                        toggleSave={toggleSave}
                        onOpenReminder={onOpenReminder}
                        searchQuery={searchQuery}
                        onOpenHowWeVerify={onOpenHowWeVerify}
                        onOpenReportIssue={onOpenReportIssue}
                        isReported={Boolean(reportedMap && reportedMap[op.id])}
                        trackerStatus={trackerData[op.id]?.status}
                        onUpdateTrackerStatus={onUpdateTrackerStatus}
                        onOpenEligibility={onOpenEligibility}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }


    // Tracker Kanban Board & Progress View (Post-Login)
