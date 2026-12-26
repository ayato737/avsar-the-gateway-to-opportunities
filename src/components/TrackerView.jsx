import React, { useState, useMemo } from 'react';
import { I18N } from '../data/i18n';
import { Icon } from './Icons';
import { OfficialApplyAction } from './Badges';
import { TRACKER_STAGES } from '../utils/storage';
import {
  computeClosingInDays,
  getUrgencyInfo,
  getRegistrationStatus,
  getGoogleCalendarUrl,
  downloadICS,
  downloadAllDeadlinesICS,
} from '../utils/dates';

    export function TrackerView({
      currentUser,
      lang,
      opportunities,
      trackerData = {},
      onUpdateTrackerStatus,
      onUpdateTrackerNotes,
      checkedDocs = {},
      toggleDocCheck,
      onOpenReminder,
      onBackToDashboard,
      onSelectOpportunity,
      onOpenEligibility
    }) {
      const t = I18N[lang];
      const trText = t.tracker || {};
      const [filterCategory, setFilterCategory] = useState('all');
      const [notesOpenMap, setNotesOpenMap] = useState({});

      // Map opportunities into tracked items
      const trackedItems = useMemo(() => {
        const list = [];
        opportunities.forEach(op => {
          const trackEntry = trackerData[op.id];
          if (trackEntry && trackEntry.status && trackEntry.status !== 'none') {
            const daysLeft = computeClosingInDays(op);
            list.push({
              op,
              status: trackEntry.status,
              notes: trackEntry.notes || '',
              updatedAt: trackEntry.updatedAt || '',
              daysLeft: daysLeft !== null ? daysLeft : 9999
            });
          }
        });
        return list;
      }, [opportunities, trackerData]);

      // Progress Summary Metrics Calculation
      const metrics = useMemo(() => {
        let appliedCount = 0;
        let closingThisWeekCount = 0;
        let totalDocsCount = 0;
        let readyDocsCount = 0;

        const stageCounts = {
          saved: 0,
          preparing: 0,
          applied: 0,
          result_awaited: 0,
          done: 0
        };

        trackedItems.forEach(item => {
          const s = item.status;
          if (stageCounts[s] !== undefined) stageCounts[s]++;
          if (s === 'applied') appliedCount++;
          if (item.daysLeft >= 0 && item.daysLeft <= 7) closingThisWeekCount++;

          const docs = item.op.documents_required || [];
          totalDocsCount += docs.length;
          const opChecked = checkedDocs[item.op.id] || {};
          docs.forEach((_, idx) => {
            if (opChecked[idx]) readyDocsCount++;
          });
        });

        const docReadinessPct = totalDocsCount > 0 ? Math.round((readyDocsCount / totalDocsCount) * 100) : 0;

        return {
          totalTracked: trackedItems.length,
          appliedCount,
          closingThisWeekCount,
          stageCounts,
          totalDocsCount,
          readyDocsCount,
          docReadinessPct
        };
      }, [trackedItems, checkedDocs]);

      // Filter by category if specified
      const filteredTrackedItems = useMemo(() => {
        if (filterCategory === 'all') return trackedItems;
        return trackedItems.filter(i => {
          if (filterCategory === 'exams') return i.op.category === 'Exams';
          if (filterCategory === 'scholarships') return i.op.category === 'Scholarships' || i.op.category === 'Essential Portals';
          if (filterCategory === 'skills') return i.op.category === 'Skill Programmes';
          if (filterCategory === 'apprenticeships') return i.op.category === 'Apprenticeships & Internships';
          return true;
        });
      }, [trackedItems, filterCategory]);

      // Group items by the 5 stages
      const itemsByStage = useMemo(() => {
        const grouped = {
          saved: [],
          preparing: [],
          applied: [],
          result_awaited: [],
          done: []
        };
        filteredTrackedItems.forEach(item => {
          if (grouped[item.status]) {
            grouped[item.status].push(item);
          }
        });
        // Sort each column by deadline ascending
        Object.keys(grouped).forEach(k => {
          grouped[k].sort((a, b) => a.daysLeft - b.daysLeft);
        });
        return grouped;
      }, [filteredTrackedItems]);

      const toggleNotesCard = (opId) => {
        setNotesOpenMap(prev => ({ ...prev, [opId]: !prev[opId] }));
      };

      return (
        <div className="space-y-6 animate-fadeIn pb-16">
          {/* Top Bar: Back to Dashboard & User Pipeline Identifier */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBackToDashboard}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors inline-flex items-center gap-1.5 text-xs font-bold"
                title="Return to discovery feed"
              >
                <Icon name="chevronLeft" className="w-4 h-4" />
                <span>{trText.backToDashboard || (lang === 'hi' ? 'डैशबोर्ड पर लौटें' : 'Back to Dashboard')}</span>
              </button>

              <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 hidden sm:block" />

              <div>
                <h1 className="text-xl sm:text-2xl font-black text-navy-900 dark:text-white">
                  {trText.title || (lang === 'hi' ? 'मेरा अवसर ट्रैकर' : 'My Opportunity Tracker')}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {currentUser?.name || 'Student'} ({currentUser?.isDemo ? 'Demo Profile' : 'Custom Profile'}) · {trText.subtitle}
                </p>
              </div>
            </div>

            {/* Actions: Export All Tracked to Calendar */}
            <div className="flex items-center gap-2">
              {trackedItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => downloadAllDeadlinesICS(trackedItems, lang)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-navy-50 text-navy-800 dark:bg-navy-950 dark:text-navy-200 border border-navy-200 dark:border-navy-800 hover:bg-navy-100 dark:hover:bg-navy-900 transition-colors inline-flex items-center gap-1.5 shadow-xs"
                  title="Export complete schedule to calendar (.ics)"
                >
                  <Icon name="calendar" className="w-3.5 h-3.5 text-saffron-500" />
                  <span>{trText.exportCalendar || (lang === 'hi' ? 'ट्रैकर कैलेंडर (.ics)' : 'Export Tracker (.ics)')}</span>
                </button>
              )}
            </div>
          </div>

          {/* PROGRESS SUMMARY BANNER (Top of Board) */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-navy-900 via-navy-850 to-slate-900 text-white border border-navy-800 shadow-md space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-400">
                  {trText.summaryHeading || (lang === 'hi' ? 'आवेदन पाइपलाइन प्रगति सारांश' : 'Application Pipeline Progress')}
                </span>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-black text-white">
                    {metrics.totalTracked}
                  </span>
                  <span className="text-sm font-semibold text-slate-300">
                    {lang === 'hi' ? 'सक्रिय अवसर ट्रैक किए जा रहे हैं' : 'Opportunities actively tracked'}
                  </span>
                </div>
              </div>

              {/* Progress Callout Badges ("3 applied, 2 closing this week") */}
              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Applied Callout */}
                <div className="px-3.5 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/30 backdrop-blur-xs flex items-center gap-2">
                  <Icon name="checkCircle" className="w-4 h-4 text-indigo-400" />
                  <div className="text-xs">
                    <strong className="text-white font-extrabold text-sm mr-1">
                      {metrics.appliedCount}
                    </strong>
                    <span className="text-indigo-200">
                      {trText.appliedCallout || (lang === 'hi' ? 'आवेदन पूर्ण' : 'applied')}
                    </span>
                  </div>
                </div>

                {/* Closing This Week Callout */}
                <div className={`px-3.5 py-2 rounded-xl border backdrop-blur-xs flex items-center gap-2 ${
                  metrics.closingThisWeekCount > 0
                    ? 'bg-red-500/20 border-red-400/40 text-red-200'
                    : 'bg-white/10 border-white/10 text-slate-300'
                }`}>
                  <Icon name="clock" className={`w-4 h-4 ${metrics.closingThisWeekCount > 0 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`} />
                  <div className="text-xs">
                    <strong className="text-white font-extrabold text-sm mr-1">
                      {metrics.closingThisWeekCount}
                    </strong>
                    <span>
                      {trText.closingWeekCallout || (lang === 'hi' ? 'इस सप्ताह अंतिम तिथि' : 'closing this week')}
                    </span>
                  </div>
                </div>

                {/* Documents Readiness Callout */}
                <div className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 backdrop-blur-xs flex items-center gap-2">
                  <Icon name="shieldCheck" className="w-4 h-4 text-emerald-400" />
                  <div className="text-xs">
                    <strong className="text-white font-extrabold text-sm mr-1">
                      {metrics.readyDocsCount}/{metrics.totalDocsCount}
                    </strong>
                    <span className="text-emerald-200">
                      {trText.docsProgressCallout || (lang === 'hi' ? 'दस्तावेज तैयार' : 'documents ready')} ({metrics.docReadinessPct}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stages Distribution Mini Bar */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap text-xs">
              <span className="text-slate-400 text-[11px] font-semibold">
                {lang === 'hi' ? 'चरणवार विभाजन:' : 'Stage breakdown:'}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {TRACKER_STAGES.map(stage => (
                  <div key={stage.id} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px]">
                    <span className={`w-2 h-2 rounded-full ${stage.accentDot}`} />
                    <span className="text-slate-300">{lang === 'hi' ? stage.titleHi : stage.titleEn}:</span>
                    <strong className="text-white font-black">{metrics.stageCounts[stage.id] || 0}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Category Filter Pills Bar */}
          <div className="flex items-center justify-between gap-3 flex-wrap text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {[
                { id: 'all', labelEn: 'All Categories', labelHi: 'सभी श्रेणियां' },
                { id: 'exams', labelEn: 'Exams', labelHi: 'परीक्षाएं' },
                { id: 'scholarships', labelEn: 'Scholarships', labelHi: 'छात्रवृत्तियां' },
                { id: 'skills', labelEn: 'Skills', labelHi: 'कौशल' },
                { id: 'apprenticeships', labelEn: 'Apprenticeships', labelHi: 'शिक्षुता' }
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterCategory(f.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap border ${
                    filterCategory === f.id
                      ? 'bg-navy-900 text-white dark:bg-white dark:text-navy-900 border-navy-900 dark:border-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'hi' ? f.labelHi : f.labelEn}
                </button>
              ))}
            </div>

            <span className="text-slate-400 text-xs font-semibold hidden sm:block">
              {lang === 'hi' ? 'कार्ड स्थानांतरित करने हेतु "स्थिति" ड्रॉपडाउन का उपयोग करें' : 'Use card "Status" dropdown to move items'}
            </span>
          </div>

          {/* EMPTY BOARD STATE (If 0 items tracked) */}
          {trackedItems.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 space-y-4 max-w-xl mx-auto shadow-sm">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-saffron-50 dark:bg-saffron-950/60 text-saffron-500 flex items-center justify-center border border-saffron-200 dark:border-saffron-800">
                <Icon name="bookmark" className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black text-navy-900 dark:text-white">
                  {trText.emptyTitle || (lang === 'hi' ? 'अभी तक कोई अवसर ट्रैक नहीं किया गया' : 'No Tracked Opportunities Yet')}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {trText.emptySubtitle || (lang === 'hi' ? 'डैशबोर्ड पर किसी भी परीक्षा, छात्रवृत्ति या इंटर्नशिप को सहेजें या उसकी स्थिति चुनकर अपनी प्रगति ट्रैक करना शुरू करें।' : 'Track exams, scholarships and internships from the Dashboard by clicking Save or selecting a status to manage your progress.')}
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="px-5 py-2.5 rounded-xl font-bold text-xs bg-saffron-500 hover:bg-saffron-600 text-white shadow-sm transition-all inline-flex items-center gap-2"
                >
                  <Icon name="search" className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'अवसर खोजें और ट्रैक करें' : 'Explore & Track Opportunities'}</span>
                </button>
              </div>
            </div>
          ) : (
            /* KANBAN-STYLE BOARD: 5 Sequential Stage Columns (Responsive Stacked on Mobile) */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
              {TRACKER_STAGES.map(stage => {
                const columnItems = itemsByStage[stage.id] || [];
                const stageTitle = lang === 'hi' ? stage.titleHi : stage.titleEn;
                const stageDesc = lang === 'hi' ? stage.descHi : stage.descEn;

                return (
                  <div
                    key={stage.id}
                    className="flex flex-col bg-slate-100/70 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 space-y-3 min-h-[380px]"
                  >
                    {/* Column Header */}
                    <div className={`p-3 rounded-xl border ${stage.headerBg} flex items-center justify-between`}>
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${stage.accentDot}`} />
                        <div>
                          <h3 className="font-extrabold text-xs text-navy-900 dark:text-white leading-tight">
                            {stageTitle}
                          </h3>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {stageDesc}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-black border ${stage.badgeClass}`}>
                        {columnItems.length}
                      </span>
                    </div>

                    {/* Column Cards List */}
                    <div className="space-y-3 flex-1">
                      {columnItems.length === 0 ? (
                        <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 space-y-1">
                          <p className="font-semibold">{lang === 'hi' ? 'इस चरण में कोई अवसर नहीं' : 'No items in this stage'}</p>
                          <p className="text-[10px]">{lang === 'hi' ? 'कार्ड की स्थिति बदलकर यहां लाएं' : 'Change status on any card to move here'}</p>
                        </div>
                      ) : (
                        columnItems.map(({ op, notes, daysLeft }) => {
                          const urgency = getUrgencyInfo(daysLeft, lang);
                          const opTitle = lang === 'hi' && op.title_hi ? op.title_hi : op.title;
                          const dateText = op.key_dates?.registration_closes || op.key_dates?.central_schemes_close || op.date || 'Check portal';
                          const docsList = op.documents_required || [];
                          const itemCheckedDocs = checkedDocs[op.id] || {};
                          const readyDocsCount = docsList.filter((_, idx) => itemCheckedDocs[idx]).length;
                          const isNotesOpen = Boolean(notesOpenMap[op.id]);

                          return (
                            <div
                              key={op.id}
                              className={`bg-white dark:bg-slate-900 rounded-xl border p-3.5 space-y-3 shadow-xs transition-all hover:shadow-md ${stage.cardBorder}`}
                            >
                              {/* Card Header: Category & Deadline Urgency Badge */}
                              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                  {op.category}
                                </span>

                                {/* Urgency Countdown Badge */}
                                <div className={`px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 ${urgency.badgeClass}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${urgency.dotClass}`} />
                                  <span>{urgency.label}</span>
                                </div>
                              </div>

                              {/* Title */}
                              <div>
                                <h4 
                                  onClick={() => {
                                    if (onSelectOpportunity) onSelectOpportunity(op);
                                  }}
                                  className="text-xs sm:text-sm font-black text-navy-900 dark:text-white hover:text-saffron-600 dark:hover:text-saffron-400 cursor-pointer line-clamp-2 leading-snug"
                                >
                                  {opTitle}
                                </h4>
                                <p className="text-[10px] text-slate-500 mt-0.5">
                                  {lang === 'hi' ? 'अंतिम तिथि:' : 'Closes:'} <strong className="text-slate-700 dark:text-slate-300">{dateText}</strong>
                                </p>
                              </div>

                              {/* DRAG-FREE STAGE CHANGER DROPDOWN (Moves card immediately) */}
                              <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider shrink-0">
                                  {trText.stageLabel || (lang === 'hi' ? 'स्थिति:' : 'Status:')}
                                </label>
                                <select
                                  value={stage.id}
                                  onChange={(e) => {
                                    const nextStatus = e.target.value;
                                    onUpdateTrackerStatus(op.id, nextStatus);
                                  }}
                                  className={`text-[11px] font-bold py-1 px-2 rounded-lg border focus:ring-1 focus:ring-saffron-500 cursor-pointer shadow-xs transition-colors w-full max-w-[150px] ${stage.badgeClass}`}
                                >
                                  {TRACKER_STAGES.map(s => (
                                    <option key={s.id} value={s.id}>
                                      {lang === 'hi' ? s.titleHi : s.titleEn}
                                    </option>
                                  ))}
                                  <option value="none">
                                    {trText.notTrackedOption || (lang === 'hi' ? '✕ ट्रैकर से हटाएं' : '✕ Remove from tracker')}
                                  </option>
                                </select>
                              </div>

                              {/* INTERACTIVE DOCUMENT CHECKLIST */}
                              {docsList.length > 0 && (
                                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="font-extrabold text-slate-700 dark:text-slate-300">
                                      {lang === 'hi' ? 'दस्तावेज चेकलिस्ट:' : 'Docs Checklist:'}
                                    </span>
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-[10px]">
                                      {readyDocsCount}/{docsList.length} {lang === 'hi' ? 'तैयार' : 'ready'}
                                    </span>
                                  </div>

                                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                                    {docsList.map((doc, idx) => {
                                      const isChecked = Boolean(itemCheckedDocs[idx]);
                                      return (
                                        <label 
                                          key={idx}
                                          className="flex items-start gap-2 cursor-pointer text-[11px] leading-tight select-none group"
                                        >
                                          <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => toggleDocCheck && toggleDocCheck(op.id, idx)}
                                            className="mt-0.5 rounded text-saffron-500 focus:ring-saffron-500 shrink-0 cursor-pointer"
                                          />
                                          <span className={`transition-colors ${
                                            isChecked 
                                              ? 'line-through text-slate-400 font-medium' 
                                              : 'text-slate-700 dark:text-slate-300 font-medium group-hover:text-saffron-600'
                                          }`}>
                                            {doc}
                                          </span>
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              {/* PERSONAL NOTES FIELD (Collapsible/Editable with Auto-Save) */}
                              <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex items-center justify-between">
                                  <button
                                    type="button"
                                    onClick={() => toggleNotesCard(op.id)}
                                    className="text-[10px] font-bold text-navy-700 dark:text-slate-300 hover:text-saffron-600 dark:hover:text-saffron-400 flex items-center gap-1 cursor-pointer"
                                  >
                                    <Icon name="edit" className="w-3 h-3 text-saffron-500" />
                                    <span>{trText.notesHeading || (lang === 'hi' ? 'व्यक्तिगत नोट्स' : 'Personal Notes')}</span>
                                    {notes && !isNotesOpen && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-saffron-500 inline-block" />
                                    )}
                                  </button>
                                  <span className="text-[9px] text-slate-400 font-medium">
                                    {trText.notesSaved || 'Auto-saved'}
                                  </span>
                                </div>

                                {isNotesOpen || Boolean(notes) ? (
                                  <textarea
                                    value={notes}
                                    onChange={(e) => onUpdateTrackerNotes && onUpdateTrackerNotes(op.id, e.target.value)}
                                    placeholder={trText.notesPlaceholder || (lang === 'hi' ? 'आवेदन संख्या, शुल्क रसीद, परीक्षा केंद्र आदि नोट करें...' : 'Note roll number, application ID, fee receipt, prep notes...')}
                                    rows={2}
                                    className="w-full text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-saffron-500 resize-none font-normal"
                                  />
                                ) : (
                                  <p 
                                    onClick={() => toggleNotesCard(op.id)}
                                    className="text-[10px] text-slate-400 italic cursor-pointer hover:text-slate-600 dark:hover:text-slate-300 line-clamp-1"
                                  >
                                    + {lang === 'hi' ? 'आवेदन विवरण व नोट्स जोड़ें...' : 'Click to add application notes...'}
                                  </p>
                                )}
                              </div>

                              {/* Card Actions: Remind Me + Google Calendar + Apply Link */}
                              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap text-[11px]">
                                <div className="flex items-center gap-1">
                                  {!getRegistrationStatus(op).isClosed && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenReminder && onOpenReminder(op)}
                                      className="p-1 rounded-md text-slate-400 hover:text-saffron-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                      title="Set 2-day reminder alert"
                                    >
                                      <Icon name="bell" className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                  <a
                                    href={getGoogleCalendarUrl(op, lang)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Add to Google Calendar"
                                  >
                                    <Icon name="calendar" className="w-3.5 h-3.5" />
                                  </a>

                                  <button
                                    type="button"
                                    onClick={() => downloadICS(op, lang)}
                                    className="p-1 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Download .ics schedule"
                                  >
                                    <Icon name="download" className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => onOpenEligibility && onOpenEligibility(op)}
                                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Icon name="userCheck" className="w-2.5 h-2.5" />
                                    <span>{t.eligibility?.buttonLabel || (lang === 'hi' ? 'पात्रता?' : 'Eligible?')}</span>
                                  </button>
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
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }


    // Explain a Notice & "Is this real?" Scam Checker Component
    
    // 3 Curated Sample Messages for Instant Demo
