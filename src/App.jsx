import React, { useState, useEffect, useCallback } from 'react';
import { EMBEDDED_OPPORTUNITIES } from './data/opportunities';
import { safeStorage, getTrackerStorageKey, getEstimatesStorageKey } from './utils/storage';
import { Icon } from './components/Icons';
import { Navbar } from './components/Navbar';
import { LandingPageView } from './components/LandingPageView';
import { DashboardView } from './components/DashboardView';
import { TrackerView } from './components/TrackerView';
import { NoticeExplainerView } from './components/NoticeExplainerView';
import { AppFooter } from './components/AppFooter';
import {
  OpportunityPreviewModal,
  EligibilityModal,
  AuthModal,
  HowWeVerifyModal,
  ReportIssueModal,
} from './components/Modals';

    export default function AvsarApp() {
      const [lang, setLang] = useState('en');
      const [darkMode, setDarkMode] = useState(() => safeStorage.get('avsar_dark_mode', true));

      // Auth & Profile state
      const [currentUser, setCurrentUser] = useState(() => safeStorage.get('avsar_user', null));
      const [isLoggedIn, setIsLoggedIn] = useState(() => safeStorage.get('avsar_logged_in', false));
      const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
      const [previewItem, setPreviewItem] = useState(null);
      const [eligibilityItem, setEligibilityItem] = useState(null);
      const [guestProfile, setGuestProfile] = useState(() => safeStorage.get('avsar_eligibility_profile', null));

      const activeEligibilityProfile = isLoggedIn ? currentUser : guestProfile;

      const handleSaveEligibilityProfile = useCallback((updatedFields) => {
        if (isLoggedIn) {
          const merged = { ...(currentUser || {}), ...updatedFields, isSet: true };
          setCurrentUser(merged);
          safeStorage.set('avsar_user', merged);
        } else {
          const merged = { ...(guestProfile || {}), ...updatedFields, isSet: true };
          setGuestProfile(merged);
          safeStorage.set('avsar_eligibility_profile', merged);
        }
      }, [isLoggedIn, currentUser, guestProfile]);

      // Current active view: 'dashboard' or 'tracker'
      const [currentView, setCurrentView] = useState('dashboard');

      // Sample preset tracker data for demo user (Rohan Kumar)
      const getSampleDemoTracker = () => ({
        'exam-jee-main-2027-s1': {
          status: 'preparing',
          updatedAt: new Date().toISOString(),
          notes: 'Class 12 PCM goal: 99+ percentile. Solving NTA mock tests & NCERT formulas. Registration deadline 22 Nov 2026.'
        },
        'sch-post-matric-sc-st-obc-minority': {
          status: 'saved',
          updatedAt: new Date().toISOString(),
          notes: 'Eligible under OBC & family income < ₹3 Lakh. Renewing caste & domicile certificates at Delhi e-district portal.'
        },
        'skill-swayam-nptel': {
          status: 'applied',
          updatedAt: new Date().toISOString(),
          notes: 'Enrolled in Free Python by IIT Madras. Verified official course enrollment ID #SW-2026-889.'
        }
      });

      // Tracker state persisted per user in localStorage (separate for demo vs custom login)
      const [trackerData, setTrackerData] = useState(() => {
        const user = safeStorage.get('avsar_user', null);
        const key = getTrackerStorageKey(user);
        const stored = safeStorage.get(key, null);
        if (stored) return stored;
        if (user && user.isDemo) {
          const sample = {
            'exam-jee-main-2027-s1': {
              status: 'preparing',
              updatedAt: new Date().toISOString(),
              notes: 'Class 12 PCM goal: 99+ percentile. Solving NTA mock tests & NCERT formulas. Registration deadline 22 Nov 2026.'
            },
            'sch-post-matric-sc-st-obc-minority': {
              status: 'saved',
              updatedAt: new Date().toISOString(),
              notes: 'Eligible under OBC & family income < ₹3 Lakh. Renewing caste & domicile certificates at Delhi e-district portal.'
            },
            'skill-swayam-nptel': {
              status: 'applied',
              updatedAt: new Date().toISOString(),
              notes: 'Enrolled in Free Python by IIT Madras. Verified official course enrollment ID #SW-2026-889.'
            }
          };
          safeStorage.set(key, sample);
          return sample;
        }
        return {};
      });

      // Saved Rank & Percentile Estimates (JEE / NEET) persisted per user
      const [savedEstimates, setSavedEstimates] = useState(() => {
        const user = safeStorage.get('avsar_user', null);
        const key = getEstimatesStorageKey(user);
        const stored = safeStorage.get(key, null);
        if (stored && Array.isArray(stored)) return stored;
        if (user && user.isDemo) {
          const sampleEstimates = [
            {
              id: 'est-demo-jee-1',
              exam: 'JEE Main 2026',
              marks: 171,
              outOf: 300,
              difficulty: 'Moderate (21 Jan Shift 1)',
              resultType: 'percentile',
              resultValue: '97.50 %ile',
              airText: 'AIR ~38,750 (approx., General)',
              date: new Date(Date.now() - 86400000 * 2).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
            }
          ];
          safeStorage.set(key, sampleEstimates);
          return sampleEstimates;
        }
        return [];
      });

      // Bookmarks & Checklist state
      const [savedItems, setSavedItems] = useState(() => safeStorage.get('avsar_saved_items', {}));
      const [checkedDocs, setCheckedDocs] = useState(() => safeStorage.get('avsar_checked_docs', {}));

      // Reminder dialog state
      const [reminderEvent, setReminderEvent] = useState(null);
      const [reminderConfirmed, setReminderConfirmed] = useState(false);

      // Trust Popover & Reporting States (Stored locally)
      const [isHowWeVerifyOpen, setIsHowWeVerifyOpen] = useState(false);
      const [reportingItem, setReportingItem] = useState(null);
      const [reportedIssues, setReportedIssues] = useState(() => safeStorage.get('avsar_reported_issues', []));
      const [reportedMap, setReportedMap] = useState(() => safeStorage.get('avsar_reported_map', {}));

      // Global Search & Filter State (Shared between Navbar and Dashboard/Home)
      const [searchQuery, setSearchQuery] = useState('');
      const [activeSectionTab, setActiveSectionTab] = useState('all');
      const [filterDeadlineSoon, setFilterDeadlineSoon] = useState(false);
      const [filterFreeOnly, setFilterFreeOnly] = useState(false);
      const [filterVerifiedOnly, setFilterVerifiedOnly] = useState(false);
      const [showOnlyEligible, setShowOnlyEligible] = useState(false);
      const [showSavedOnly, setShowSavedOnly] = useState(false);
      const [showExpired, setShowExpired] = useState(false);

      // Reset all search & filter parameters
      const handleResetFilters = useCallback(() => {
        setSearchQuery('');
        setActiveSectionTab('all');
        setFilterDeadlineSoon(false);
        setFilterFreeOnly(false);
        setFilterVerifiedOnly(false);
        setShowOnlyEligible(false);
        setShowSavedOnly(false);
        setShowExpired(false);
      }, []);

      // Toggle dark mode class on html document
      useEffect(() => {
        const root = document.documentElement;
        if (darkMode) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
        safeStorage.set('avsar_dark_mode', darkMode);
      }, [darkMode]);

      // Login handler (switches user & loads user-specific tracker)
      const handleLogin = (user) => {
        setCurrentUser(user);
        setIsLoggedIn(true);
        safeStorage.set('avsar_user', user);
        safeStorage.set('avsar_logged_in', true);

        // Load or seed user-specific tracker
        const key = getTrackerStorageKey(user);
        let userTracker = safeStorage.get(key, null);
        if (!userTracker && user.isDemo) {
          userTracker = getSampleDemoTracker();
          safeStorage.set(key, userTracker);
        }
        setTrackerData(userTracker || {});

        // Load or seed user-specific estimates
        const estKey = getEstimatesStorageKey(user);
        let userEst = safeStorage.get(estKey, null);
        if (!userEst && user.isDemo) {
          userEst = [
            {
              id: 'est-demo-jee-1',
              exam: 'JEE Main 2026',
              marks: 171,
              outOf: 300,
              difficulty: 'Moderate (21 Jan Shift 1)',
              resultType: 'percentile',
              resultValue: '97.50 %ile',
              airText: 'AIR ~38,750 (approx., General)',
              date: new Date(Date.now() - 86400000 * 2).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
            }
          ];
          safeStorage.set(estKey, userEst);
        }
        setSavedEstimates(userEst || []);
      };

      // Logout handler
      const handleLogout = () => {
        setIsLoggedIn(false);
        setCurrentView('dashboard');
        safeStorage.set('avsar_logged_in', false);
      };

      // Handler to save an exam estimate to user's profile and storage
      const handleSaveEstimate = (newEstimate) => {
        const estimateWithId = {
          ...newEstimate,
          id: newEstimate.id || 'est-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
          savedAt: new Date().toISOString()
        };
        setSavedEstimates(prev => {
          const filtered = (prev || []).filter(e => e.id !== estimateWithId.id);
          const next = [estimateWithId, ...filtered];
          const key = getEstimatesStorageKey(currentUser);
          safeStorage.set(key, next);
          return next;
        });
      };

      // Handler to delete a saved estimate
      const handleDeleteEstimate = (id) => {
        setSavedEstimates(prev => {
          const next = (prev || []).filter(e => e.id !== id);
          const key = getEstimatesStorageKey(currentUser);
          safeStorage.set(key, next);
          return next;
        });
      };

      // Update tracker item stage (Saved / Preparing / Applied / Result awaited / Done / None)
      const handleUpdateTrackerStatus = (itemId, newStatus) => {
        setTrackerData(prev => {
          const next = { ...prev };
          if (!newStatus || newStatus === 'none') {
            delete next[itemId];
          } else {
            next[itemId] = {
              ...(next[itemId] || {}),
              status: newStatus,
              updatedAt: new Date().toISOString()
            };
          }
          const key = getTrackerStorageKey(currentUser);
          safeStorage.set(key, next);
          return next;
        });

        // Sync with savedItems
        setSavedItems(prev => {
          const nextSaved = { ...prev };
          if (!newStatus || newStatus === 'none') {
            delete nextSaved[itemId];
          } else {
            nextSaved[itemId] = true;
          }
          safeStorage.set('avsar_saved_items', nextSaved);
          return nextSaved;
        });
      };

      // Update personal notes on tracked opportunity
      const handleUpdateTrackerNotes = (itemId, notes) => {
        setTrackerData(prev => {
          const currentEntry = prev[itemId] || { status: 'saved' };
          const next = {
            ...prev,
            [itemId]: {
              ...currentEntry,
              notes,
              updatedAt: new Date().toISOString()
            }
          };
          const key = getTrackerStorageKey(currentUser);
          safeStorage.set(key, next);
          return next;
        });
      };

      // Bookmark save toggle handler
      const toggleSaveItem = (id) => {
        const willBeSaved = !savedItems[id];
        setSavedItems(prev => {
          const next = { ...prev, [id]: willBeSaved };
          safeStorage.set('avsar_saved_items', next);
          return next;
        });

        // Sync with tracker: if saving, add to tracker with status 'saved'
        setTrackerData(prev => {
          const next = { ...prev };
          if (willBeSaved) {
            if (!next[id] || next[id].status === 'none') {
              next[id] = { status: 'saved', updatedAt: new Date().toISOString(), notes: next[id]?.notes || '' };
            }
          } else {
            delete next[id];
          }
          const key = getTrackerStorageKey(currentUser);
          safeStorage.set(key, next);
          return next;
        });
      };

      // Checklist document handler
      const toggleDocCheck = (opId, docIndex) => {
        setCheckedDocs(prev => {
          const current = prev[opId] || {};
          const nextOpDocs = { ...current, [docIndex]: !current[docIndex] };
          const nextState = { ...prev, [opId]: nextOpDocs };
          safeStorage.set('avsar_checked_docs', nextState);
          return nextState;
        });
      };

      // Save user reported inaccuracy locally
      const handleSaveReport = useCallback((report) => {
        setReportedIssues(prev => {
          const next = [report, ...(prev || [])];
          safeStorage.set('avsar_reported_issues', next);
          return next;
        });
        setReportedMap(prev => {
          const next = { ...(prev || {}), [report.opportunityId]: true };
          safeStorage.set('avsar_reported_map', next);
          return next;
        });
      }, []);

      const savedCount = Object.values(savedItems || {}).filter(Boolean).length;
      const trackerCount = Object.values(trackerData || {}).filter(t => t && t.status && t.status !== 'none').length;

      return (
        <div className="min-h-screen flex flex-col overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200">
          {/* Top Navbar with Global Search Bar & Nav Switcher */}
          <Navbar
            isLoggedIn={isLoggedIn}
            currentUser={currentUser}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onLogout={handleLogout}
            lang={lang}
            setLang={setLang}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            savedCount={savedCount}
            currentView={currentView}
            setCurrentView={setCurrentView}
            trackerCount={trackerCount}
            onShowSaved={() => {
              if (isLoggedIn) {
                setCurrentView('dashboard');
                setShowSavedOnly(true);
                setActiveSectionTab('all');
              } else {
                setIsAuthModalOpen(true);
              }
            }}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            opportunities={EMBEDDED_OPPORTUNITIES}
            showExpired={showExpired}
            onOpenReminder={(op) => { setReminderEvent(op); setReminderConfirmed(false); }}
            onSelectOpportunity={(op) => {
              if (isLoggedIn) {
                setCurrentView('dashboard');
                setSearchQuery(op.title);
                const el = document.getElementById(op.id);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              } else {
                setPreviewItem(op);
              }
            }}
          />

          {/* Main Content Area: Notice Explainer vs Dashboard vs Tracker vs Landing */}
          <main className="flex-1 min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 w-full">
            {currentView === 'notice' ? (
              <NoticeExplainerView
                lang={lang}
                onBackToDashboard={() => setCurrentView('dashboard')}
              />
            ) : isLoggedIn ? (
              currentView === 'tracker' ? (
                <TrackerView
                  currentUser={currentUser}
                  lang={lang}
                  opportunities={EMBEDDED_OPPORTUNITIES}
                  trackerData={trackerData}
                  onUpdateTrackerStatus={handleUpdateTrackerStatus}
                  onUpdateTrackerNotes={handleUpdateTrackerNotes}
                  checkedDocs={checkedDocs}
                  toggleDocCheck={toggleDocCheck}
                  onOpenReminder={(op) => { setReminderEvent(op); setReminderConfirmed(false); }}
                  onBackToDashboard={() => setCurrentView('dashboard')}
                  onSelectOpportunity={(op) => {
                    setCurrentView('dashboard');
                    setSearchQuery(op.title);
                    const el = document.getElementById(op.id);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  onOpenEligibility={(op) => setEligibilityItem(op)}
                />
              ) : (
                <DashboardView
                  currentUser={currentUser}
                  lang={lang}
                  opportunities={EMBEDDED_OPPORTUNITIES}
                  savedItems={savedItems}
                  toggleSave={toggleSaveItem}
                  checkedDocs={checkedDocs}
                  toggleDocCheck={toggleDocCheck}
                  onOpenAuth={() => setIsAuthModalOpen(true)}
                  onOpenReminder={(op) => { setReminderEvent(op); setReminderConfirmed(false); }}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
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
                  onResetFilters={handleResetFilters}
                  onOpenHowWeVerify={() => setIsHowWeVerifyOpen(true)}
                  onOpenReportIssue={(item) => setReportingItem(item)}
                  reportedMap={reportedMap}
                  trackerData={trackerData}
                  onUpdateTrackerStatus={handleUpdateTrackerStatus}
                  onNavigateToTracker={() => setCurrentView('tracker')}
                  onNavigateToNotice={() => setCurrentView('notice')}
                  savedEstimates={savedEstimates}
                  onSaveEstimate={handleSaveEstimate}
                  onDeleteEstimate={handleDeleteEstimate}
                  onOpenEligibility={(op) => setEligibilityItem(op)}
                  showExpired={showExpired}
                  setShowExpired={setShowExpired}
                />
              )
            ) : (
              <LandingPageView
                lang={lang}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                opportunities={EMBEDDED_OPPORTUNITIES}
                onSelectPreview={(item) => setPreviewItem(item)}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                activeSectionTab={activeSectionTab}
                setActiveSectionTab={setActiveSectionTab}
                filterDeadlineSoon={filterDeadlineSoon}
                setFilterDeadlineSoon={setFilterDeadlineSoon}
                filterFreeOnly={filterFreeOnly}
                setFilterFreeOnly={setFilterFreeOnly}
                filterVerifiedOnly={filterVerifiedOnly}
                setFilterVerifiedOnly={setFilterVerifiedOnly}
                onResetFilters={handleResetFilters}
                onOpenHowWeVerify={() => setIsHowWeVerifyOpen(true)}
                onOpenReportIssue={(item) => setReportingItem(item)}
                reportedMap={reportedMap}
                onNavigateToNotice={() => setCurrentView('notice')}
                onOpenEligibility={(op) => setEligibilityItem(op)}
                eligibilityProfile={activeEligibilityProfile}
                showExpired={showExpired}
                setShowExpired={setShowExpired}
              />
            )}
          </main>

          {/* Footer */}
          <AppFooter
            lang={lang}
            onOpenHowWeVerify={() => setIsHowWeVerifyOpen(true)}
            onNavigateToNotice={() => setCurrentView('notice')}
            opportunities={EMBEDDED_OPPORTUNITIES}
            showExpired={showExpired}
          />

          {/* Opportunity Preview Modal (For Unauthenticated Landing Page Exploration) */}
          {previewItem && (
            <OpportunityPreviewModal
              item={previewItem}
              lang={lang}
              onClose={() => setPreviewItem(null)}
              onOpenEligibility={(op) => setEligibilityItem(op)}
              onPromptAuth={() => {
                setPreviewItem(null);
                setIsAuthModalOpen(true);
              }}
            />
          )}

          {/* "Am I eligible?" Deterministic Rule Checker Modal */}
          {eligibilityItem && (
            <EligibilityModal
              opportunity={eligibilityItem}
              onClose={() => setEligibilityItem(null)}
              profile={activeEligibilityProfile}
              onSaveProfile={handleSaveEligibilityProfile}
              lang={lang}
              checkedDocs={checkedDocs}
              toggleDocCheck={toggleDocCheck}
            />
          )}

          {/* Authentication & Profile Modal (Demo One-Click + Custom 8-Dimension Profile) */}
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onLogin={handleLogin}
            lang={lang}
            initialData={currentUser}
            isEditMode={isLoggedIn}
          />

          {/* How We Verify Popover Modal */}
          <HowWeVerifyModal
            isOpen={isHowWeVerifyOpen}
            onClose={() => setIsHowWeVerifyOpen(false)}
            lang={lang}
          />

          {/* Report Inaccurate Information Modal (Saved Locally) */}
          <ReportIssueModal
            isOpen={Boolean(reportingItem)}
            onClose={() => setReportingItem(null)}
            opportunity={reportingItem}
            lang={lang}
            onSaveReport={handleSaveReport}
          />

          {/* Reminder Confirmation Modal */}
          {reminderEvent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
              <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl text-center">
                <div className="w-12 h-12 mx-auto rounded-xl bg-saffron-50 dark:bg-saffron-950/60 text-saffron-500 flex items-center justify-center">
                  <Icon name="bell" className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                  {lang === 'hi' ? 'समय-सीमा अलर्ट शेड्यूल करें' : 'Set Deadline Alert'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? 'अंतिम तिथि से 2 दिन पहले अलर्ट प्राप्त करें:' : 'Automated reminder 2 days before closing for:'}
                </p>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-navy-800 dark:text-slate-200">
                  {lang === 'hi' && reminderEvent.title_hi ? reminderEvent.title_hi : reminderEvent.title}
                </div>

                {!reminderConfirmed ? (
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setReminderEvent(null)}
                      className="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReminderConfirmed(true)}
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-saffron-500 text-white hover:bg-saffron-600"
                    >
                      {lang === 'hi' ? 'अलर्ट जोड़ें' : 'Set Reminder'}
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs space-y-2">
                    <p className="font-bold">✓ {lang === 'hi' ? 'रिमाइंडर शेड्यूल हो गया!' : 'Reminder Scheduled!'}</p>
                    <p>{lang === 'hi' ? 'आपको अंतिम तिथि से 2 दिन पहले अलर्ट मिलेगा।' : 'You will receive an automated alert 2 days prior to closing.'}</p>
                    <button
                      type="button"
                      onClick={() => { setReminderEvent(null); setReminderConfirmed(false); }}
                      className="w-full py-2 rounded-lg bg-emerald-600 text-white font-bold"
                    >
                      {lang === 'hi' ? 'पूर्ण' : 'Done'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      );
    }
