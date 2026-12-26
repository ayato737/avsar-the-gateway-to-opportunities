import React, { useState, useEffect, useMemo, useRef } from 'react';
import { I18N } from '../data/i18n';
import { Icon, HighlightText } from './Icons';
import { searchOpportunity } from '../utils/search';
import { evaluateMatch } from '../utils/eligibility';
import { getRegistrationStatus, getDomainFromUrl } from '../utils/dates';

    export function InstantSearchDropdown({
      isOpen,
      onClose,
      query,
      opportunities,
      onSelectOpportunity,
      onSelectQuery,
      currentUser,
      lang = 'en',
      showExpired = false
    }) {
      const dropdownRef = useRef(null);

      // Close on outside click
      useEffect(() => {
        function handleClickOutside(event) {
          if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
            onClose();
          }
        }
        function handleKeyDown(event) {
          if (event.key === 'Escape') {
            onClose();
          }
        }
        if (isOpen) {
          document.addEventListener('mousedown', handleClickOutside);
          document.addEventListener('keydown', handleKeyDown);
        }
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
          document.removeEventListener('keydown', handleKeyDown);
        };
      }, [isOpen, onClose]);

      // Filter matching opportunities (respecting showExpired toggle)
      const searchResults = useMemo(() => {
        if (!isOpen || !query || !query.trim()) return [];
        return opportunities
          .filter(op => showExpired || !getRegistrationStatus(op).isClosed)
          .map(op => {
            const res = searchOpportunity(op, query);
            const matchResult = currentUser && currentUser.isSet ? evaluateMatch(op, currentUser, lang) : null;
            return {
              op,
              matches: res.matches,
              score: res.score,
              matchedField: res.matchedField,
              matchScore: matchResult ? matchResult.score : null
            };
          })
          .filter(r => r.matches)
          .sort((a, b) => b.score - a.score);
      }, [isOpen, opportunities, query, currentUser, lang, showExpired]);

      // Category breakdown
      const categoriesFound = useMemo(() => {
        const counts = {};
        searchResults.forEach(({ op }) => {
          counts[op.category] = (counts[op.category] || 0) + 1;
        });
        return counts;
      }, [searchResults]);

      if (!isOpen || !query || !query.trim()) return null;

      const topSuggestions = searchResults.slice(0, 5);
      const remainingCount = searchResults.length - topSuggestions.length;

      return (
        <div
          ref={dropdownRef}
          className="absolute left-0 right-0 top-full mt-2 z-50 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/80 overflow-hidden animate-fadeIn text-left"
        >
          {/* Header Row */}
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-bold flex items-center gap-1.5 text-navy-900 dark:text-white">
              <Icon name="search" className="w-3.5 h-3.5 text-saffron-500" />
              <span>
                {searchResults.length}{' '}
                {lang === 'hi' ? 'अवसर मिले' : 'matching opportunities'}
              </span>
            </span>

            {/* Category breakdown badges */}
            <div className="hidden sm:flex items-center gap-1.5 flex-wrap">
              {Object.entries(categoriesFound).slice(0, 3).map(([cat, cnt]) => (
                <span
                  key={cat}
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600"
                >
                  {cat.split(' ')[0]}: {cnt}
                </span>
              ))}
            </div>
          </div>

          {/* Suggestions List */}
          {topSuggestions.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-[380px] overflow-y-auto">
              {topSuggestions.map(({ op, matchScore, matchedField }) => {
                const domain = getDomainFromUrl(op.official_url);
                return (
                  <div
                    key={op.id}
                    onClick={() => {
                      if (onSelectOpportunity) onSelectOpportunity(op);
                      else if (onSelectQuery) onSelectQuery(op.title);
                      onClose();
                    }}
                    className="p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-navy-100 dark:bg-navy-950 text-navy-800 dark:text-navy-200 border border-navy-200 dark:border-navy-800">
                          {op.category}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {domain}
                        </span>
                        {matchScore !== null && (
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                            matchScore >= 80 ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}>
                            {matchScore}% match
                          </span>
                        )}
                      </div>

                      <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-saffron-600 dark:group-hover:text-saffron-400 transition-colors truncate">
                        <HighlightText
                          text={lang === 'hi' && op.title_hi ? op.title_hi : op.title}
                          query={query}
                        />
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        <HighlightText
                          text={lang === 'hi' && op.benefit_hi ? op.benefit_hi : op.benefit}
                          query={query}
                        />
                      </p>
                    </div>

                    <div className="shrink-0 p-1.5 rounded-lg text-slate-400 group-hover:text-saffron-500 group-hover:bg-saffron-50 dark:group-hover:bg-saffron-950/60 transition-all">
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </div>
                  </div>
                );
              })}

              {remainingCount > 0 && (
                <div
                  onClick={() => {
                    if (onSelectQuery) onSelectQuery(query);
                    onClose();
                  }}
                  className="p-3 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-center text-xs font-bold text-saffron-600 dark:text-saffron-400 cursor-pointer transition-colors"
                >
                  +{remainingCount} {lang === 'hi' ? 'अन्य परिणाम देखने हेतु क्लिक करें' : 'more matching opportunities · Click to view all'}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 text-center space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'hi' ? `"${query}" के लिए कोई त्वरित परिणाम नहीं मिला।` : `No direct matches for "${query}".`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
                <span className="text-[11px] text-slate-400">{lang === 'hi' ? 'सुझाव:' : 'Try:'}</span>
                {['JEE', 'scholarship for girls', 'free coding course'].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      if (onSelectQuery) onSelectQuery(s);
                      onClose();
                    }}
                    className="px-2 py-0.5 rounded-full bg-slate-100 hover:bg-saffron-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold border border-slate-200 dark:border-slate-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer note */}
          <div className="px-4 py-2 bg-slate-100 dark:bg-slate-950 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
            <span>{lang === 'hi' ? 'Enter दबाएं या क्लिक करें' : 'Press Enter to view full results'}</span>
            <span className="font-mono text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded">ESC to close</span>
          </div>
        </div>
      );
    }

    // Filter Chips Component for sections, deadline soon, free, verified, eligible, saved
    export function FilterChipsBar({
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
      showExpired = false,
      setShowExpired,
      counts = {},
      onResetFilters,
      isLoggedIn = false,
      lang = 'en'
    }) {
      const t = I18N[lang];
      const fc = t.dashboard.filterChips;

      const hasActiveFilters = activeSectionTab !== 'all' || 
                              filterDeadlineSoon || 
                              filterFreeOnly || 
                              filterVerifiedOnly || 
                              showOnlyEligible || 
                              showSavedOnly ||
                              showExpired;

      const sections = [
        { id: 'all', label: fc.all, count: counts.all || 0, icon: 'sparkles' },
        { id: 'exams', label: fc.exams, count: counts.exams || 0, icon: 'bookOpen' },
        { id: 'scholarships', label: fc.scholarships, count: counts.scholarships || 0, icon: 'award' },
        { id: 'skills', label: fc.skills, count: counts.skills || 0, icon: 'sparkles' },
        { id: 'apprenticeships', label: fc.apprenticeships, count: counts.apprenticeships || 0, icon: 'briefcase' },
      ];

      return (
        <div className="space-y-3">
          {/* Row 1: Section Chips with Count Badges */}
          <div className="flex items-center gap-1.5 flex-wrap pb-1 text-xs max-w-full">
            {sections.map(s => {
              const isActive = activeSectionTab === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSectionTab(s.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold whitespace-nowrap border transition-all ${
                    isActive
                      ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 border-navy-900 dark:border-saffron-500 shadow-sm scale-[1.02]'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon name={s.icon} className={`w-3.5 h-3.5 ${isActive ? 'text-saffron-400 dark:text-navy-950' : 'text-slate-400'}`} />
                  <span>{s.label}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                    isActive
                      ? 'bg-white/20 text-white dark:bg-navy-950/20 dark:text-navy-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}>
                    {s.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Condition Filter Chips (Deadline soon, Free, Verified, Eligible, Saved) */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            {/* Deadline Soon Chip */}
            <button
              type="button"
              onClick={() => setFilterDeadlineSoon(!filterDeadlineSoon)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border transition-all ${
                filterDeadlineSoon
                  ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
              }`}
            >
              <Icon name="clock" className={`w-3.5 h-3.5 ${filterDeadlineSoon ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`} />
              <span>{fc.deadlineSoon}</span>
              <span className="text-[10px] opacity-75">({counts.deadlineSoon || 0})</span>
            </button>

            {/* Free / DBT Chip */}
            <button
              type="button"
              onClick={() => setFilterFreeOnly(!filterFreeOnly)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border transition-all ${
                filterFreeOnly
                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
              }`}
            >
              <Icon name="award" className={`w-3.5 h-3.5 ${filterFreeOnly ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
              <span>{fc.freeOnly}</span>
              <span className="text-[10px] opacity-75">({counts.freeOnly || 0})</span>
            </button>

            {/* Verified Official Chip */}
            <button
              type="button"
              onClick={() => setFilterVerifiedOnly(!filterVerifiedOnly)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border transition-all ${
                filterVerifiedOnly
                  ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-900 dark:text-blue-200 border-blue-300 dark:border-blue-700 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
              }`}
            >
              <Icon name="shieldCheck" className={`w-3.5 h-3.5 ${filterVerifiedOnly ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
              <span>{fc.verifiedOnly}</span>
              <span className="text-[10px] opacity-75">({counts.verifiedOnly || 0})</span>
            </button>

            {/* Only Eligible Chip (when logged in) */}
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => setShowOnlyEligible(!showOnlyEligible)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border transition-all ${
                  showOnlyEligible
                    ? 'bg-saffron-100 dark:bg-saffron-950/80 text-saffron-900 dark:text-saffron-200 border-saffron-300 dark:border-saffron-700 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                }`}
              >
                <Icon name="userCheck" className={`w-3.5 h-3.5 ${showOnlyEligible ? 'text-saffron-600 dark:text-saffron-400' : 'text-slate-400'}`} />
                <span>{fc.onlyEligible}</span>
                <span className="text-[10px] opacity-75">({counts.eligibleOnly || 0})</span>
              </button>
            )}

            {/* Saved Items Chip (when logged in) */}
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => setShowSavedOnly(!showSavedOnly)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border transition-all ${
                  showSavedOnly
                    ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                }`}
              >
                <Icon name="starFilled" className={`w-3.5 h-3.5 ${showSavedOnly ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`} />
                <span>{fc.savedOnly}</span>
                <span className="text-[10px] opacity-75">({counts.savedOnly || 0})</span>
              </button>
            )}

            {/* Show Expired Toggle Chip */}
            {typeof setShowExpired === 'function' && (
              <button
                type="button"
                onClick={() => setShowExpired(!showExpired)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border transition-all ${
                  showExpired
                    ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 border-slate-700 dark:border-slate-300 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                }`}
              >
                <Icon name="clock" className={`w-3.5 h-3.5 ${showExpired ? 'text-amber-400 dark:text-amber-600' : 'text-slate-400'}`} />
                <span>{lang === 'hi' ? 'समाप्त दिखाएं' : 'Show expired'}</span>
                <span className="text-[10px] opacity-75">({counts.expiredCount || 0})</span>
              </button>
            )}

            {/* Clear All Filters button */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="ml-auto text-xs font-semibold text-red-600 dark:text-red-400 hover:underline px-2 py-1"
              >
                ✕ {lang === 'hi' ? 'रीसेट करें' : 'Reset all'}
              </button>
            )}
          </div>
        </div>
      );
    }

    // Clean Empty State component with suggested searches
    export function SearchEmptyState({
      query,
      onSelectSuggestion,
      onResetFilters,
      lang = 'en'
    }) {
      const suggestions = [
        { label: "JEE", icon: "bookOpen" },
        { label: "scholarship for girls", icon: "award" },
        { label: "free coding course", icon: "sparkles" },
        { label: "PM Internship", icon: "briefcase" },
        { label: "SWAYAM", icon: "bookOpen" },
        { label: "NSP", icon: "award" }
      ];

      return (
        <div className="p-8 sm:p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 max-w-2xl mx-auto my-6 animate-fadeIn">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-500 shadow-sm">
            <Icon name="search" className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-extrabold text-navy-900 dark:text-white">
              {lang === 'hi' ? 'कोई मेल खाता अवसर नहीं मिला' : 'No matching opportunities found'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              {query ? (
                lang === 'hi' 
                  ? `"${query}" के लिए कोई अवसर नहीं मिला। वर्तनी जांचें या नीचे दिए गए लोकप्रिय खोज सुझावों को आजमाएं:`
                  : `We couldn't find any opportunities matching "${query}". Check for typos or explore our most popular searches below:`
              ) : (
                lang === 'hi'
                  ? 'वर्तमान फ़िल्टर के साथ कोई अवसर मेल नहीं खाता। कृपया फ़िल्टर रीसेट करें।'
                  : 'No opportunities match your current filter selections. Try resetting filters.'
              )}
            </p>
          </div>

          {/* Suggested Search Pills */}
          <div className="space-y-3 pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {lang === 'hi' ? 'लोकप्रिय खोज विषय (क्लिक करें):' : 'Popular suggested searches (click to try):'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {suggestions.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onSelectSuggestion(s.label)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 hover:bg-saffron-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 hover:text-saffron-700 dark:text-slate-300 dark:hover:text-saffron-300 border border-slate-200 hover:border-saffron-300 dark:border-slate-700 transition-all shadow-xs hover:scale-105 active:scale-95"
                >
                  <Icon name={s.icon} className="w-3.5 h-3.5 text-saffron-500" />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Reset button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={onResetFilters}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 transition-colors"
            >
              {lang === 'hi' ? 'सभी फ़िल्टर और खोज रीसेट करें' : 'Clear search & reset all filters'}
            </button>
          </div>
        </div>
      );
    }


// Modal components for "How we verify" and "Report wrong info"
