import React, { useState, useEffect, useMemo, useRef } from 'react';
import { I18N } from '../data/i18n';
import { Icon } from './Icons';
import { InstantSearchDropdown } from './SearchAndFilters';
import { evaluateMatch } from '../utils/eligibility';
import { computeClosingInDays, getUrgencyInfo, getGoogleCalendarUrl, downloadAllDeadlinesICS } from '../utils/dates';

    export function Navbar({
      isLoggedIn,
      currentUser,
      onOpenAuth,
      onLogout,
      lang,
      setLang,
      darkMode,
      setDarkMode,
      savedCount,
      onShowSaved,
      searchQuery,
      setSearchQuery,
      opportunities = [],
      onSelectOpportunity,
      onOpenReminder,
      currentView = 'dashboard',
      setCurrentView,
      trackerCount = 0,
      showExpired = false
    }) {
      const t = I18N[lang];
      const csText = t.closingSoon || {};
      const [isSearchFocused, setIsSearchFocused] = useState(false);
      const [isBellOpen, setIsBellOpen] = useState(false);
      const searchInputRef = useRef(null);
      const bellRef = useRef(null);

      // Compute upcoming deadlines strictly matching logged-in user profile closing within 30 days
      const closingSoonItems = useMemo(() => {
        if (!currentUser || !isLoggedIn) return [];
        return (opportunities || [])
          .map(op => {
            const matchResult = evaluateMatch(op, currentUser, lang);
            const daysLeft = computeClosingInDays(op);
            return {
              op,
              matchResult,
              isEligible: matchResult ? matchResult.isEligible : false,
              daysLeft: daysLeft !== null ? daysLeft : 9999
            };
          })
          .filter(item => item.isEligible && item.daysLeft !== null && item.daysLeft >= 0 && item.daysLeft <= 30)
          .sort((a, b) => a.daysLeft - b.daysLeft);
      }, [opportunities, currentUser, lang, isLoggedIn]);

      // Determine highest urgency among closing soon items
      const hasCriticalDeadlines = closingSoonItems.some(i => i.daysLeft <= 3);
      const hasUrgentDeadlines = closingSoonItems.some(i => i.daysLeft <= 7);

      // Close bell dropdown on outside click or escape key
      useEffect(() => {
        function handleClickOutside(e) {
          if (bellRef.current && !bellRef.current.contains(e.target)) {
            setIsBellOpen(false);
          }
        }
        function handleKeyDown(e) {
          if (e.key === 'Escape') {
            setIsBellOpen(false);
            setIsSearchFocused(false);
          }
        }
        if (isBellOpen) {
          document.addEventListener('mousedown', handleClickOutside);
          document.addEventListener('keydown', handleKeyDown);
          return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
          };
        }
      }, [isBellOpen]);

      return (
        <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 sm:h-20 gap-2">
              
              {/* Logo */}
              <div 
                className="flex items-center gap-2.5 shrink-0 cursor-pointer" 
                onClick={() => { 
                  setSearchQuery(''); 
                  if (setCurrentView) setCurrentView('dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-navy-800 via-navy-700 to-saffron-500 flex items-center justify-center text-white font-black text-xl shadow-md shrink-0">
                  अ
                </div>
                <div>
                  <span className="font-extrabold text-xl tracking-tight text-navy-900 dark:text-white">
                    {t.appTitle}
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden 2xl:block">
                    {t.tagline}
                  </p>
                </div>
              </div>

              {/* NAV TABS (Dashboard / Tracker / Explain Notice) - Desktop */}
              <nav className="hidden md:flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold shrink-0 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => setCurrentView && setCurrentView('dashboard')}
                  className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                    currentView === 'dashboard'
                      ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon name="grid" className="w-3.5 h-3.5 text-saffron-500" />
                  <span>{lang === 'hi' ? (isLoggedIn ? 'डैशबोर्ड' : 'अवलोकन') : (isLoggedIn ? 'Dashboard' : 'Explore')}</span>
                </button>

                {isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => setCurrentView && setCurrentView('tracker')}
                    className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                      currentView === 'tracker'
                        ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon name="bookmark" className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{lang === 'hi' ? 'मेरा ट्रैकर' : 'My Tracker'}</span>
                    {trackerCount > 0 && (
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                        currentView === 'tracker'
                          ? 'bg-saffron-500 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}>
                        {trackerCount}
                      </span>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setCurrentView && setCurrentView('notice')}
                  className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                    currentView === 'notice'
                      ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={lang === 'hi' ? 'परिपत्र समझें एवं फ़र्ज़ी संदेश जांच' : 'Explain Notice & Scam Checker'}
                >
                  <Icon name="shieldCheck" className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{lang === 'hi' ? 'परिपत्र जांच' : 'Explain Notice'}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-black ${
                    currentView === 'notice'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}>
                    {lang === 'hi' ? 'सत्यता' : 'Real?'}
                  </span>
                </button>
              </nav>

              {/* GLOBAL SEARCH BAR (Navbar - hidden on narrow mobile where Landing/Dashboard render full-width search bars) */}
              <div className="hidden sm:block flex-1 min-w-0 max-w-lg mx-1 sm:mx-2 relative">
                <div className="relative flex items-center min-w-0">
                  <div className="absolute left-3.5 pointer-events-none text-slate-400">
                    <Icon name="search" className="w-4 h-4" />
                  </div>
                  <input
                    ref={searchInputRef}
                    type="text"
                    size={1}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setIsSearchFocused(false);
                      }
                    }}
                    placeholder={lang === 'hi' ? 'परीक्षा, छात्रवृत्ति, कौशल खोजें (उदा. JEE)...' : 'Search exams, scholarships, skills (e.g. JEE)...'}
                    className="w-full min-w-0 pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-saffron-500/50 focus:border-saffron-500 transition-all placeholder:text-slate-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        if (searchInputRef.current) searchInputRef.current.focus();
                      }}
                      className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                      title="Clear search"
                    >
                      <Icon name="x" className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Instant Suggestions Floating Dropdown */}
                <InstantSearchDropdown
                  isOpen={isSearchFocused && Boolean(searchQuery && searchQuery.trim())}
                  onClose={() => setIsSearchFocused(false)}
                  query={searchQuery}
                  opportunities={opportunities}
                  onSelectOpportunity={(op) => {
                    if (onSelectOpportunity) onSelectOpportunity(op);
                    setIsSearchFocused(false);
                  }}
                  onSelectQuery={(q) => {
                    setSearchQuery(q);
                    setIsSearchFocused(false);
                  }}
                  currentUser={currentUser}
                  lang={lang}
                  showExpired={showExpired}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Language Toggle */}
                <button
                  type="button"
                  onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title="Toggle Language"
                >
                  <Icon name="languages" className="w-4 h-4 text-saffron-500" />
                  <span className="hidden sm:inline">{lang === 'en' ? 'हिंदी' : 'English'}</span>
                </button>

                {/* Dark Mode Toggle */}
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title="Toggle Theme"
                >
                  <Icon name={darkMode ? "sun" : "moon"} className="w-4 h-4" />
                </button>

                {/* Logged in vs Logged out actions */}
                {isLoggedIn ? (
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    
                    {/* BELL ICON NOTIFICATION BUTTON & FLOATING DROPDOWN */}
                    <div className="relative" ref={bellRef}>
                      <button
                        type="button"
                        onClick={() => setIsBellOpen(!isBellOpen)}
                        className={`relative p-2 rounded-xl border transition-all ${
                          isBellOpen 
                            ? 'bg-saffron-50 text-saffron-700 dark:bg-saffron-950/60 dark:text-saffron-300 border-saffron-300 dark:border-saffron-700' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                        title={lang === 'hi' ? 'निकटवर्ती समय-सीमाएं (घंटी)' : 'Approaching Deadlines'}
                        aria-label="Approaching Deadlines Notifications"
                      >
                        <Icon name="bell" className="w-4 h-4" />
                        
                        {/* Count Badge on Bell Icon */}
                        {closingSoonItems.length > 0 && (
                          <span 
                            className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black flex items-center justify-center text-white shadow-xs ${
                              hasCriticalDeadlines 
                                ? 'bg-red-600 animate-pulse' 
                                : hasUrgentDeadlines 
                                  ? 'bg-saffron-500' 
                                  : 'bg-emerald-600'
                            }`}
                          >
                            {closingSoonItems.length}
                          </span>
                        )}
                      </button>

                      {/* Dropdown Popover of Nearest Deadlines */}
                      {isBellOpen && (
                        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl z-50 overflow-hidden animate-fadeIn">
                          {/* Header */}
                          <div className="p-3.5 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-lg bg-saffron-50 dark:bg-saffron-950/60 text-saffron-500">
                                <Icon name="bell" className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className="text-xs font-extrabold text-navy-900 dark:text-white">
                                  {csText.bellTitle || (lang === 'hi' ? 'आगामी समय-सीमाएं' : 'Upcoming Deadlines')}
                                </h4>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {csText.bellSubtitle || (lang === 'hi' ? 'आपकी प्रोफ़ाइल के अनुसार' : 'Matched to your profile')}
                                </p>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-navy-100 dark:bg-navy-900 text-navy-800 dark:text-navy-200">
                              {closingSoonItems.length} {lang === 'hi' ? 'समय-सीमा' : closingSoonItems.length === 1 ? 'Deadline' : 'Deadlines'}
                            </span>
                          </div>

                          {/* Nearest Deadlines Items List */}
                          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                            {closingSoonItems.length === 0 ? (
                              <div className="p-6 text-center space-y-2">
                                <div className="w-10 h-10 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                  <Icon name="checkCircle" className="w-5 h-5" />
                                </div>
                                <p className="text-xs font-bold text-slate-800 dark:text-white">
                                  {csText.bellEmpty || (lang === 'hi' ? 'कोई समय-सीमा शीघ्र समाप्त नहीं हो रही!' : 'No approaching deadlines!')}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {lang === 'hi' ? 'आपकी प्रोफ़ाइल के सभी अवसर 30 दिन से अधिक दूर हैं।' : 'All matching opportunities have comfortable time to apply.'}
                                </p>
                              </div>
                            ) : (
                              closingSoonItems.map(({ op, daysLeft }) => {
                                const urgency = getUrgencyInfo(daysLeft, lang);
                                const opTitle = lang === 'hi' && op.title_hi ? op.title_hi : op.title;
                                const dateText = op.key_dates?.registration_closes || op.key_dates?.central_schemes_close || op.date || 'Check site';

                                return (
                                  <div 
                                    key={op.id} 
                                    className={`p-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-850/60 space-y-2 ${
                                      daysLeft <= 3 ? 'bg-red-50/20 dark:bg-red-950/10' : ''
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="space-y-0.5">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                            {op.category}
                                          </span>
                                          <span className="text-slate-300 dark:text-slate-700">·</span>
                                          <span className={`px-2 py-0.5 rounded-full text-[10px] ${urgency.badgeClass}`}>
                                            {urgency.label}
                                          </span>
                                        </div>
                                        <h5 
                                          onClick={() => {
                                            setIsBellOpen(false);
                                            const el = document.getElementById(op.id);
                                            if (el) {
                                              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                            } else if (onSelectOpportunity) {
                                              onSelectOpportunity(op);
                                            }
                                          }}
                                          className="text-xs font-extrabold text-navy-900 dark:text-white hover:text-saffron-600 dark:hover:text-saffron-400 cursor-pointer line-clamp-1 pt-0.5"
                                        >
                                          {opTitle}
                                        </h5>
                                      </div>
                                    </div>

                                    {/* Action row with Remind Me, Google Calendar & Jump to Card */}
                                    <div className="flex items-center justify-between text-[11px] pt-1">
                                      <span className="text-slate-500 text-[10px] font-medium">
                                        {lang === 'hi' ? 'अंतिम तिथि:' : 'Closes:'} <strong className="text-slate-700 dark:text-slate-300">{dateText}</strong>
                                      </span>

                                      <div className="flex items-center gap-1.5">
                                        {/* Remind me button */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setIsBellOpen(false);
                                            if (onOpenReminder) onOpenReminder(op);
                                          }}
                                          className="px-2 py-1 rounded-lg text-[10px] font-bold bg-saffron-50 dark:bg-saffron-950/60 text-saffron-700 dark:text-saffron-300 hover:bg-saffron-100 dark:hover:bg-saffron-900 border border-saffron-200 dark:border-saffron-800 transition-colors inline-flex items-center gap-1"
                                          title="Schedule 2-day reminder alert"
                                        >
                                          <Icon name="bell" className="w-3 h-3 text-saffron-500" />
                                          <span>{csText.remindMe || (lang === 'hi' ? 'रिमाइंडर' : 'Remind me')}</span>
                                        </button>

                                        {/* Google Calendar Link */}
                                        <a
                                          href={getGoogleCalendarUrl(op, lang)}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="p-1 rounded-lg text-slate-400 hover:text-navy-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                          title="Add to Google Calendar"
                                        >
                                          <Icon name="calendar" className="w-3.5 h-3.5 text-blue-500" />
                                        </a>

                                        {/* Scroll to Card Link */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setIsBellOpen(false);
                                            const el = document.getElementById(op.id);
                                            if (el) {
                                              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                            }
                                          }}
                                          className="p-1 rounded-lg text-slate-400 hover:text-navy-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                          title="Scroll to opportunity card"
                                        >
                                          <Icon name="externalLink" className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>

                          {/* Footer with link to Closing Soon dashboard section & All Deadlines .ics */}
                          <div className="p-3 bg-slate-50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
                            <button
                              type="button"
                              onClick={() => {
                                setIsBellOpen(false);
                                const el = document.getElementById('closing-soon-section');
                                if (el) {
                                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }
                              }}
                              className="font-bold text-navy-700 dark:text-slate-300 hover:text-saffron-600 dark:hover:text-saffron-400 transition-colors flex items-center gap-1.5"
                            >
                              <Icon name="calendar" className="w-3.5 h-3.5 text-saffron-500" />
                              <span>{csText.viewAllClosing || (lang === 'hi' ? 'शीघ्र समाप्त अनुभाग देखें' : 'View Closing Soon section')}</span>
                            </button>

                            {closingSoonItems.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  downloadAllDeadlinesICS(closingSoonItems, lang);
                                }}
                                className="px-2 py-0.5 rounded-md text-[10px] font-extrabold text-saffron-600 hover:text-saffron-700 hover:bg-saffron-50 dark:hover:bg-saffron-950/40 transition-colors inline-flex items-center gap-1"
                                title="Download .ics schedule for all upcoming deadlines"
                              >
                                <Icon name="download" className="w-3 h-3" />
                                <span>{lang === 'hi' ? 'सभी .ics' : 'Export .ics'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Saved count badge */}
                    <button
                      type="button"
                      onClick={onShowSaved}
                      className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-saffron-50 dark:bg-saffron-950/60 text-saffron-700 dark:text-saffron-300 border border-saffron-200 dark:border-saffron-800 hover:bg-saffron-100 transition-colors"
                      title="View Saved Items"
                    >
                      <Icon name="starFilled" className="w-3.5 h-3.5 text-saffron-500" />
                      <span>{savedCount}</span>
                    </button>

                    {/* Profile Chip */}
                    <div className="hidden 2xl:flex items-center gap-2 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="font-bold text-emerald-900 dark:text-emerald-200 truncate max-w-[120px]">
                        {currentUser?.name || 'Student'} ({currentUser?.age || 18}y)
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="p-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      title="Edit Profile"
                    >
                      <Icon name="edit" className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={onLogout}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-900 hover:bg-red-100 transition-colors"
                      title="Log Out"
                    >
                      <Icon name="logOut" className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{lang === 'hi' ? 'लॉग आउट' : 'Log out'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-saffron-500 hover:bg-saffron-600 shadow-sm transition-all whitespace-nowrap"
                    >
                      {lang === 'hi' ? 'लॉग इन' : 'Sign In'}
                    </button>
                  </div>
                )}
              </div>

            </div>

            {/* Mobile Nav Tabs Bar */}
            <div className="md:hidden flex items-center justify-center gap-1.5 py-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCurrentView && setCurrentView('dashboard')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                  currentView === 'dashboard'
                    ? 'bg-navy-900 text-white dark:bg-white dark:text-navy-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon name="grid" className="w-3.5 h-3.5 text-saffron-500" />
                <span>{lang === 'hi' ? (isLoggedIn ? 'डैशबोर्ड' : 'अवलोकन') : (isLoggedIn ? 'Dashboard' : 'Explore')}</span>
              </button>

              {isLoggedIn && (
                <button
                  type="button"
                  onClick={() => setCurrentView && setCurrentView('tracker')}
                  className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                    currentView === 'tracker'
                      ? 'bg-navy-900 text-white dark:bg-white dark:text-navy-900 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon name="bookmark" className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{lang === 'hi' ? 'ट्रैकर' : 'Tracker'}</span>
                  {trackerCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-saffron-500 text-white">
                      {trackerCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setCurrentView && setCurrentView('notice')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                  currentView === 'notice'
                    ? 'bg-navy-900 text-white dark:bg-white dark:text-navy-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon name="shieldCheck" className="w-3.5 h-3.5 text-emerald-500" />
                <span>{lang === 'hi' ? 'परिपत्र जांच' : 'Notice Check'}</span>
              </button>
            </div>
          </div>
        </header>
      );
    }


    // =========================================================================
    // EXAM PREDICTOR DATA CONSTANTS (READ-ONLY)
    // =========================================================================

    // 1. JEE MAIN DATA CONSTANTS (READ-ONLY)
