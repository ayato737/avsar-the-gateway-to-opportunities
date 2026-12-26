import React from 'react';
import { Icon } from './Icons';
import { I18N } from '../data/i18n';
import { getDomainFromUrl, getRegistrationStatus, getOfficialSourceInfo, isLastCheckedStale } from '../utils/dates';

    export function StatusBadge({ item, status, lang }) {
      const regStatus = getRegistrationStatus(item || { status });
      const isUnder7 = regStatus.isUnder7Days;

      let badgeClass = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700";
      let badgeText = lang === 'hi' ? regStatus.labelHi : regStatus.labelEn;

      if (regStatus.isClosed) {
        badgeClass = "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700";
      } else if (isUnder7) {
        badgeClass = "bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-200 border-amber-300 dark:border-amber-700";
      } else if (regStatus.status === 'Open') {
        badgeClass = "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
      }

      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border max-w-full leading-snug ${badgeClass}`}>
          {regStatus.status === 'Open' && !isUnder7 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />}
          {isUnder7 && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />}
          <span>{badgeText}</span>
        </span>
      );
    }

    // Shared Apply Action Component: handles expired disabled state, broken link warning, and domain label
    export function OfficialApplyAction({ item, regStatus, lang = 'en', compact = false }) {
      if (!item) return null;
      const domain = getDomainFromUrl(item.official_url);
      const isBroken = item.link_status === 'broken';
      const isClosed = Boolean(regStatus?.isClosed);
      const t = I18N[lang];

      if (isClosed) {
        return (
          <div className="inline-flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              disabled
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 cursor-not-allowed opacity-70"
              title={lang === 'hi' ? 'आवेदन समय-सीमा समाप्त' : 'Applications closed'}
            >
              <span>{lang === 'hi' ? 'आवेदन बंद' : 'Apply (Closed)'}</span>
            </button>
            {domain && (
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                ({domain})
              </span>
            )}
          </div>
        );
      }

      if (isBroken) {
        return (
          <div className="inline-flex items-center gap-1.5 flex-wrap px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] font-bold">
            <Icon name="alertTriangle" className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              {lang === 'hi'
                ? 'लिंक अनुपलब्ध, आधिकारिक पोर्टल पर खोजें'
                : 'Link unavailable, search on the official portal'}
            </span>
            {domain && (
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                {domain}
              </span>
            )}
          </div>
        );
      }

      return (
        <div className="inline-flex items-center gap-1.5 flex-wrap">
          <a
            href={item.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-xl text-xs font-bold text-white bg-navy-800 hover:bg-navy-900 dark:bg-saffron-500 dark:hover:bg-saffron-600 shadow-sm transition-all ${
              compact ? 'px-2.5 py-1.5' : 'px-3.5 py-1.5'
            }`}
          >
            <span>{compact ? (lang === 'hi' ? 'आवेदन' : 'Apply') : t.common.applyOfficial}</span>
            <Icon name="externalLink" className="w-3.5 h-3.5" />
          </a>
          {domain && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {domain}
            </span>
          )}
        </div>
      );
    }

    // Standardised Trust Information Component for every listing
    export function TrustBadge({
      item,
      lang = 'en',
      onOpenHowWeVerify,
      onOpenReportIssue,
      isReported = false
    }) {
      const t = I18N[lang]?.trust || {
        verified: "Verified",
        unverified: "Unverified, check official site",
        lastChecked: "Last checked:",
        howWeVerify: "How we verify",
        reportWrongInfo: "Report wrong info"
      };
      const trustInfo = getOfficialSourceInfo(item);
      if (!trustInfo) return null;

      const isConfirmed = trustInfo.isConfirmed && !item.is_unverified;
      const isBrokenLink = item.link_status === 'broken';
      const isStale = isLastCheckedStale(trustInfo.lastChecked);

      return (
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            {isConfirmed ? (
              /* Verified Badge: official source name, official URL (opens in new tab), last checked date */
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
                <Icon name="checkCircle" className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-extrabold text-[11px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  {t.verified}
                </span>
                <span className="text-emerald-300 dark:text-emerald-700">·</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {lang === 'hi' ? trustInfo.sourceNameHi : trustInfo.sourceName}
                </span>
                <span className="text-emerald-300 dark:text-emerald-700">·</span>
                {isBrokenLink ? (
                  <span className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    {trustInfo.domain}
                  </span>
                ) : (
                  <a
                    href={trustInfo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] underline hover:text-emerald-600 dark:hover:text-emerald-300 inline-flex items-center gap-0.5 font-semibold text-emerald-800 dark:text-emerald-300"
                    title={lang === 'hi' ? 'आधिकारिक वेबसाइट नए टैब में खोलें' : 'Open official site in new tab'}
                  >
                    <span>{trustInfo.domain}</span>
                    <Icon name="externalLink" className="w-3 h-3 ml-0.5" />
                  </a>
                )}
              </div>
            ) : (
              /* Unverified Warning Badge */
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold">
                <Icon name="alertTriangle" className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{t.unverified}</span>
                {trustInfo.url && !isBrokenLink && (
                  <>
                    <span className="text-amber-300 dark:text-amber-700">·</span>
                    <a
                      href={trustInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[11px] underline hover:text-amber-700 dark:hover:text-amber-300 inline-flex items-center gap-0.5"
                    >
                      <span>{trustInfo.domain}</span>
                      <Icon name="externalLink" className="w-3 h-3 ml-0.5" />
                    </a>
                  </>
                )}
              </div>
            )}

            {/* Last verified line + Needs re-check warning if > 30 days old */}
            <span className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1.5 flex-wrap font-mono">
              <span>{lang === 'hi' ? 'अंतिम सत्यापन:' : 'Last verified:'}</span>
              <strong className="text-slate-700 dark:text-slate-300 font-semibold">{trustInfo.lastChecked}</strong>
              {isStale && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 font-sans text-[10px] font-bold">
                  <Icon name="alertTriangle" className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{lang === 'hi' ? 'पुनः जांच आवश्यक' : 'Needs re-check'}</span>
                </span>
              )}
            </span>

            {/* "How we verify" popover trigger */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenHowWeVerify) onOpenHowWeVerify();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy-700 dark:text-slate-300 hover:text-saffron-600 dark:hover:text-saffron-400 underline decoration-slate-300 dark:decoration-slate-700 hover:decoration-saffron-500 transition-colors cursor-pointer"
              title="View verification methodology"
            >
              <Icon name="info" className="w-3 h-3 text-saffron-500 shrink-0" />
              <span>{t.howWeVerify}</span>
            </button>
          </div>

          {/* "Report wrong info" button */}
          <div className="flex items-center gap-2">
            {isReported && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[10px] font-bold">
                <span>✓</span>
                <span>{lang === 'hi' ? 'रिपोर्ट दर्ज' : 'Reported'}</span>
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenReportIssue) onOpenReportIssue(item);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors py-0.5 cursor-pointer"
              title={t.reportWrongInfo}
            >
              <Icon name="flag" className="w-3 h-3 text-slate-400 hover:text-red-500 shrink-0" />
              <span className="hover:underline">{t.reportWrongInfo}</span>
            </button>
          </div>
        </div>
      );
    }

    // Opportunity Card with Match %, "Why this matches" & "Missing" Lists, Save Button & Status Dropdown, Search Highlight & Standard Trust Badge
