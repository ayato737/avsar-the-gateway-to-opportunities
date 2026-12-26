import React, { useState } from 'react';
import { I18N } from '../data/i18n';
import { Icon, HighlightText } from './Icons';
import { StatusBadge, OfficialApplyAction, TrustBadge } from './Badges';
import { evaluateMatch } from '../utils/eligibility';
import { getRegistrationStatus, getItemCost, getGoogleCalendarUrl, downloadICS } from '../utils/dates';

    export function OpportunityCard({
      item,
      lang,
      userProfile,
      checkedDocs,
      toggleDocCheck,
      isSaved,
      toggleSave,
      onOpenReminder,
      searchQuery = "",
      onOpenHowWeVerify,
      onOpenReportIssue,
      isReported = false,
      trackerStatus,
      onUpdateTrackerStatus,
      onOpenEligibility
    }) {
      const t = I18N[lang];
      const [showDetails, setShowDetails] = useState(false);
      const itemCheckedDocs = (checkedDocs && checkedDocs[item.id]) || {};

      const matchResult = userProfile && userProfile.isSet ? evaluateMatch(item, userProfile, lang) : null;
      const regStatus = getRegistrationStatus(item);
      const costType = getItemCost(item);

      const costLabel = costType === 'free'
        ? (lang === 'hi' ? 'मुफ़्त (Free)' : 'Free')
        : costType === 'free-with-paid-exam'
          ? (lang === 'hi' ? 'मुफ़्त अध्ययन (वैकल्पिक परीक्षा)' : 'Free Learning (Optional exam)')
          : (lang === 'hi' ? 'सशुल्क परीक्षा (Paid)' : 'Paid Entrance');

      const deadlineDisplay = item.key_dates?.registration_closes || 
                             item.key_dates?.central_schemes_close || 
                             item.key_dates?.closing_date || 
                             item.key_dates?.last_date || 
                             (lang === 'hi' ? 'पोर्टल पर देखें' : 'Check official site');

      const titleText = (lang === 'hi' && item.title_hi ? item.title_hi : item.title) || '';
      const benefitText = (lang === 'hi' && item.benefit_hi ? item.benefit_hi : item.benefit) || '';

      const isItemTrackedOrSaved = isSaved || (trackerStatus && trackerStatus !== 'none');
      const currentActiveStatus = trackerStatus || (isSaved ? 'saved' : 'none');

      return (
        <div
          id={item.id}
          className={`min-w-0 bg-white dark:bg-slate-900 rounded-2xl border p-5 sm:p-6 space-y-4 shadow-sm card-lift relative ${
            matchResult && matchResult.isEligible
              ? 'border-emerald-500/50 ring-1 ring-emerald-500/20'
              : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          {/* Top Row: Category, Cost & Track Controls (Save Button + Status Dropdown) */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="font-extrabold uppercase tracking-wider text-navy-800 dark:text-slate-300">
                {item.category}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="font-semibold text-slate-600 dark:text-slate-400">
                {costLabel}
              </span>
            </div>

            {/* Save Button & Status Dropdown (Saved / Preparing / Applied / Result awaited / Done) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Save Button */}
              <button
                type="button"
                onClick={() => {
                  if (toggleSave) toggleSave(item.id);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 ${
                  isItemTrackedOrSaved
                    ? 'bg-saffron-50 dark:bg-saffron-950/60 border-saffron-300 dark:border-saffron-700 text-saffron-600 dark:text-saffron-400 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                title={isItemTrackedOrSaved ? (lang === 'hi' ? 'सहेजे गए से हटाएं' : 'Remove saved bookmark') : (lang === 'hi' ? 'अवसर सहेजें' : 'Save opportunity')}
              >
                <Icon name={isItemTrackedOrSaved ? "starFilled" : "star"} className="w-3.5 h-3.5 text-saffron-500" />
                <span>{isItemTrackedOrSaved ? (lang === 'hi' ? 'सहेजा' : 'Saved') : (lang === 'hi' ? 'सहेजें' : 'Save')}</span>
              </button>

              {/* Status Dropdown */}
              <div className="relative">
                <select
                  value={currentActiveStatus}
                  onChange={(e) => {
                    const newStatus = e.target.value;
                    if (onUpdateTrackerStatus) {
                      onUpdateTrackerStatus(item.id, newStatus);
                    }
                  }}
                  className={`text-xs font-bold px-2.5 py-1 rounded-xl border focus:outline-hidden focus:ring-1 focus:ring-saffron-500 cursor-pointer shadow-xs transition-colors ${
                    currentActiveStatus === 'preparing'
                      ? 'bg-saffron-50 text-saffron-800 dark:bg-saffron-950/60 dark:text-saffron-300 border-saffron-300 dark:border-saffron-700'
                      : currentActiveStatus === 'applied'
                        ? 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
                        : currentActiveStatus === 'result_awaited'
                          ? 'bg-purple-50 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-300 dark:border-purple-700'
                          : currentActiveStatus === 'done'
                            ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                            : currentActiveStatus === 'saved'
                              ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                  title={lang === 'hi' ? 'ट्रैकर स्थिति चुनें' : 'Track status'}
                >
                  <option value="none">{lang === 'hi' ? 'स्थिति चुनें...' : 'Status...'}</option>
                  <option value="saved">{lang === 'hi' ? 'Saved (सहेजा गया)' : 'Saved'}</option>
                  <option value="preparing">{lang === 'hi' ? 'Preparing (तैयारी जारी)' : 'Preparing'}</option>
                  <option value="applied">{lang === 'hi' ? 'Applied (आवेदन किया)' : 'Applied'}</option>
                  <option value="result_awaited">{lang === 'hi' ? 'Result awaited (परिणाम प्रतीक्षित)' : 'Result awaited'}</option>
                  <option value="done">{lang === 'hi' ? 'Done (पूर्ण)' : 'Done'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Title & Status Badge */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="flex-1 min-w-[180px] font-bold text-lg text-slate-900 dark:text-white leading-snug group-hover:text-navy-600 transition-colors">
                <HighlightText text={titleText} query={searchQuery} />
              </h3>
              <div className="max-w-full">
                <StatusBadge item={item} lang={lang} />
              </div>
            </div>

            {/* STANDARDISED TRUST INFORMATION BADGE ON EVERY LISTING */}
            <TrustBadge
              item={item}
              lang={lang}
              onOpenHowWeVerify={onOpenHowWeVerify}
              onOpenReportIssue={onOpenReportIssue}
              isReported={isReported}
            />
          </div>

          {/* MATCH SCORE & ELIGIBILITY BREAKDOWN (When Logged in) */}
          {matchResult && (
            <div className={`p-3.5 rounded-xl border text-xs space-y-2.5 ${
              matchResult.isEligible 
                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60' 
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60'
            }`}>
              {/* Header with Match % and Eligibility Badge */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                    matchResult.isEligible
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}>
                    {matchResult.score}% {lang === 'hi' ? 'मिलान' : 'Match'}
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {matchResult.isEligible
                      ? (lang === 'hi' ? '✓ आप इस अवसर हेतु पूर्णतः पात्र हैं' : '✓ Fully Eligible for this Opportunity')
                      : (lang === 'hi' ? '⚠ कुछ पात्रता शर्तें अपूर्ण' : '⚠ Action required for eligibility')}
                  </span>
                </div>
              </div>

              {/* "Why this matches" list */}
              {matchResult.whyMatches && matchResult.whyMatches.length > 0 && (
                <div className="space-y-1">
                  <div className="font-bold text-emerald-800 dark:text-emerald-300 text-[11px] uppercase tracking-wider">
                    {lang === 'hi' ? 'पात्रता मिलान विवरण:' : 'Why this matches your profile:'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {matchResult.whyMatches.map((m, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-900 text-slate-700 dark:text-slate-300 text-[11px]">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>{m}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* "Missing" list */}
              {matchResult.missing && matchResult.missing.length > 0 && (
                <div className="space-y-1 pt-1 border-t border-slate-200 dark:border-slate-700/50">
                  <div className="font-bold text-amber-700 dark:text-amber-400 text-[11px] uppercase tracking-wider">
                    {lang === 'hi' ? 'अपात्रता अथवा आवश्यक शर्तें:' : 'Missing / Restrictive criteria:'}
                  </div>
                  <div className="space-y-1">
                    {matchResult.missing.map((mis, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-amber-800 dark:text-amber-300 text-[11px]">
                        <span className="font-bold text-amber-500">✕</span>
                        <span>{mis}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tags */}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                >
                  #<HighlightText text={tag} query={searchQuery} />
                </span>
              ))}
            </div>
          )}

          {/* Key Opportunity Details */}
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800/80">
              <span className="font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                {t.common.whoCanApply}:
              </span>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-normal">
                <HighlightText text={item.who_can_apply} query={searchQuery} />
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
              <span className="font-bold text-emerald-800 dark:text-emerald-400 block mb-0.5">
                {t.common.benefit}:
              </span>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-normal">
                <HighlightText text={benefitText} query={searchQuery} />
              </p>
            </div>
          </div>

          {/* Deadline Row */}
          <div className="flex items-center justify-between text-xs pt-1">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <Icon name="calendar" className="w-4 h-4 text-saffron-500 shrink-0" />
              <span>
                <strong className="text-slate-700 dark:text-slate-300">
                  {lang === 'hi' ? 'अंतिम तिथि:' : 'Closes:'}
                </strong>{' '}
                {deadlineDisplay}
              </span>
            </div>

            {/* Quick Add to Calendar */}
            <div className="flex items-center gap-1">
              <a
                href={getGoogleCalendarUrl(item, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 rounded text-slate-400 hover:text-navy-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Add to Google Calendar"
              >
                <Icon name="calendar" className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => downloadICS(item, lang)}
                className="p-1 rounded text-slate-400 hover:text-navy-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Download .ics Calendar File"
              >
                <Icon name="download" className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Expandable Section: Documents Checklist & Application Steps */}
          {showDetails && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-4 text-xs animate-fadeIn">
              {/* Documents Checklist with Progress */}
              {item.documents_required && item.documents_required.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {t.common.docsRequired}
                    </span>
                    {(() => {
                      const totalDocs = item.documents_required.length;
                      const readyDocs = item.documents_required.filter((_, idx) => itemCheckedDocs[idx]).length;
                      const progressPct = (readyDocs / totalDocs) * 100;
                      return (
                        <span className="text-[11px] font-semibold text-slate-500">
                          {readyDocs}/{totalDocs} {lang === 'hi' ? 'तैयार' : 'ready'} ({Math.round(progressPct)}%)
                        </span>
                      );
                    })()}
                  </div>

                  {/* Checklist items */}
                  <div className="space-y-1.5 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    {item.documents_required.map((doc, idx) => {
                      const isChecked = !!itemCheckedDocs[idx];
                      return (
                        <label
                          key={idx}
                          className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleDocCheck && toggleDocCheck(item.id, idx)}
                            className="w-4 h-4 rounded text-saffron-500 focus:ring-saffron-400 border-slate-300 dark:border-slate-600 dark:bg-slate-700 cursor-pointer"
                          />
                          <span className={isChecked ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
                            {doc}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* How to Apply Steps */}
              {item.how_to_apply && item.how_to_apply.length > 0 && (
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">
                    {t.common.howToApply}:
                  </span>
                  <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    {item.how_to_apply.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Key Dates Table */}
              {item.key_dates && (
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">
                    {t.common.keyDates}:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px]">
                    {Object.entries(item.key_dates).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-1 border-b sm:border-b-0 border-slate-200 dark:border-slate-700 py-0.5">
                        <span className="text-slate-500 capitalize">{k.replace(/_/g, ' ')}:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detail-view "Am I eligible?" trigger */}
              <div className="pt-2 flex items-center justify-between gap-2 flex-wrap border-t border-slate-200/70 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? 'प्रत्येक नियम की जांच आधिकारिक अधिसूचना से करें:' : 'Check rule-by-rule eligibility against official notice:'}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenEligibility && onOpenEligibility(item)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all cursor-pointer"
                >
                  <Icon name="userCheck" className="w-3.5 h-3.5" />
                  <span>{t.eligibility?.buttonLabel || (lang === 'hi' ? 'क्या मैं पात्र हूँ?' : 'Am I eligible?')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Card Actions Footer */}
          <div className="pt-2 flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className="inline-flex items-center gap-1 text-xs font-bold text-navy-700 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <span>{showDetails ? (lang === 'hi' ? 'कम विवरण' : 'Hide Checklist') : (lang === 'hi' ? 'चेकलिस्ट व तिथियां' : 'Checklist & Details')}</span>
              <Icon name={showDetails ? "chevronUp" : "chevronDown"} className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenEligibility && onOpenEligibility(item)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 border border-emerald-300 dark:border-emerald-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                title={t.eligibility?.buttonLabel || 'Am I eligible?'}
              >
                <Icon name="userCheck" className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{t.eligibility?.buttonLabel || (lang === 'hi' ? 'क्या मैं पात्र हूँ?' : 'Am I eligible?')}</span>
              </button>

              {!regStatus.isClosed && (
                <button
                  type="button"
                  onClick={() => onOpenReminder && onOpenReminder(item)}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors inline-flex items-center gap-1"
                  title="Schedule 2-day reminder alert"
                >
                  <Icon name="bell" className="w-3.5 h-3.5 text-saffron-500" />
                  <span className="hidden sm:inline">{lang === 'hi' ? 'रिमाइंडर' : 'Alert'}</span>
                </button>
              )}

              <OfficialApplyAction item={item} regStatus={regStatus} lang={lang} />
            </div>
          </div>
        </div>
      );
    }


    // Instant Search Dropdown component for Navbar and Search Hero
