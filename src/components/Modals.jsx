import React, { useState, useEffect, useMemo } from 'react';
import { I18N } from '../data/i18n';
import { Icon } from './Icons';
import {
  EDU_LABELS_EN,
  EDU_LABELS_HI,
  STREAM_LABELS_EN,
  STREAM_LABELS_HI,
  INCOME_BANDS,
  STATE_LABELS_EN,
  STATE_LABELS_HI,
  GENDER_LABELS_EN,
  GENDER_LABELS_HI,
  evaluateEligibility,
} from '../utils/eligibility';
import { getRegistrationStatus, getDomainFromUrl, isLastCheckedStale } from '../utils/dates';

    export function HowWeVerifyModal({ isOpen, onClose, lang = 'en' }) {
      useEffect(() => {
        function handleKeyDown(e) {
          if (e.key === 'Escape') onClose();
        }
        if (isOpen) {
          document.addEventListener('keydown', handleKeyDown);
        }
        return () => document.removeEventListener('keydown', handleKeyDown);
      }, [isOpen, onClose]);

      if (!isOpen) return null;
      const t = I18N[lang].trust;

      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6 text-left">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Icon name="shieldCheck" className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-navy-900 dark:text-white">
                    {t.howTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.howSub}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Verification Pillars */}
            <div className="space-y-4 text-xs">
              {/* Pillar 1 */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-extrabold text-sm">
                  <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-xs">
                    🌐
                  </span>
                  <span>{t.pillar1Title}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {t.pillar1Desc}
                </p>
              </div>

              {/* Pillar 2 */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-extrabold text-sm">
                  <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-xs">
                    📄
                  </span>
                  <span>{t.pillar2Title}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {t.pillar2Desc}
                </p>
              </div>

              {/* Pillar 3 */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-extrabold text-sm">
                  <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-xs">
                    🔄
                  </span>
                  <span>{t.pillar3Title}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {t.pillar3Desc}
                </p>
              </div>
            </div>

            {/* Trust Guarantee Note */}
            <div className="p-3.5 rounded-xl bg-navy-50 dark:bg-navy-950/60 border border-navy-200 dark:border-navy-800 text-[11px] text-navy-900 dark:text-navy-200 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-navy-800 dark:text-navy-100">
                <Icon name="checkCircle" className="w-3.5 h-3.5 text-emerald-500" />
                <span>₹0 Mediation Guarantee</span>
              </span>
              <p className="text-slate-600 dark:text-slate-400">
                {lang === 'hi'
                  ? 'अवसर पर प्रदर्शित सभी फॉर्म लिंक सीधे संबंधित विभाग की आधिकारिक साइट पर खुलते हैं। हम कभी भी किसी तीसरे पक्ष का भुगतान गेटवे नहीं जोड़ते।'
                  : 'Avsar only links directly to official government portals. We never insert middleman application fees or redirect through commercial gateways.'}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl font-bold text-xs bg-navy-800 hover:bg-navy-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white transition-colors"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Modal Form for "Report wrong info" (Stored locally in localStorage)
    export function ReportIssueModal({ isOpen, onClose, opportunity, lang = 'en', onSaveReport }) {
      const [issueType, setIssueType] = useState('deadline');
      const [details, setDetails] = useState('');
      const [contact, setContact] = useState('');
      const [isSubmitted, setIsSubmitted] = useState(false);

      useEffect(() => {
        function handleKeyDown(e) {
          if (e.key === 'Escape') onClose();
        }
        if (isOpen) {
          document.addEventListener('keydown', handleKeyDown);
          setIsSubmitted(false);
          setDetails('');
          setContact('');
          setIssueType('deadline');
        }
        return () => document.removeEventListener('keydown', handleKeyDown);
      }, [isOpen, onClose]);

      if (!isOpen || !opportunity) return null;
      const t = I18N[lang].trust;

      const handleSubmit = (e) => {
        e.preventDefault();
        const report = {
          id: 'rep_' + Date.now(),
          opportunityId: opportunity.id,
          opportunityTitle: opportunity.title,
          officialUrl: opportunity.official_url,
          issueType,
          details,
          contact: contact.trim() || 'Anonymous',
          reportedAt: new Date().toISOString(),
          status: 'Under Review (Local)'
        };

        if (onSaveReport) {
          onSaveReport(report);
        }
        setIsSubmitted(true);
        setTimeout(() => {
          onClose();
        }, 1800);
      };

      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-5 text-left">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Icon name="flag" className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-navy-900 dark:text-white">
                    {t.reportTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.reportSub}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            {/* Target Opportunity Preview Card */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {lang === 'hi' ? 'संबंधित अवसर:' : 'Listing under review:'}
              </span>
              <p className="font-bold text-slate-900 dark:text-white">
                {lang === 'hi' && opportunity.title_hi ? opportunity.title_hi : opportunity.title}
              </p>
              <p className="text-slate-500 font-mono text-[11px] truncate">
                {opportunity.official_url}
              </p>
            </div>

            {isSubmitted ? (
              <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-center space-y-2 animate-fadeIn">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-900/80 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                  <Icon name="checkCircle" className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                  {lang === 'hi' ? 'रिपोर्ट सफलतापूर्वक दर्ज!' : 'Report Recorded Successfully!'}
                </h4>
                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  {t.reportSavedSuccess}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* Issue Category Select */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    {t.issueTypeLabel}
                  </label>
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                  >
                    <option value="deadline">{t.issueDeadline}</option>
                    <option value="eligibility">{t.issueEligibility}</option>
                    <option value="link">{t.issueLink}</option>
                    <option value="fees_stipend">{t.issueFees}</option>
                    <option value="docs">{t.issueDocs}</option>
                    <option value="other">{t.issueOther}</option>
                  </select>
                </div>

                {/* Details Textarea */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    {t.detailsLabel}
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={t.detailsPlaceholder}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-normal leading-relaxed"
                  />
                </div>

                {/* Contact Email / Phone (Optional) */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    {t.contactLabel}
                  </label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="email@example.com / 9876543210"
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <p className="text-[10px] text-slate-400">
                    {lang === 'hi' ? 'यह जानकारी केवल आपके स्थानीय ब्राउज़र स्टोरेज में सुरक्षित रहेगी।' : 'This feedback is stored locally in your browser storage.'}
                  </p>
                </div>

                {/* Form Buttons */}
                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-all"
                  >
                    {t.submitReport}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      );
    }


export function OpportunityPreviewModal({ item, lang, onClose, onPromptAuth, onOpenEligibility }) {
      if (!item) return null;
      const elText = I18N[lang]?.eligibility || {};
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
                  {item.category}
                </span>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white mt-0.5">
                  {lang === 'hi' && item.title_hi ? item.title_hi : item.title}
                </h3>
              </div>
              <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <div>
                <span className="font-bold text-slate-500 dark:text-slate-400 uppercase">{I18N[lang].common.whoCanApply}:</span>
                <p className="text-slate-800 dark:text-slate-200 mt-0.5">{item.who_can_apply}</p>
              </div>
              <div>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase">{I18N[lang].common.benefit}:</span>
                <p className="text-slate-800 dark:text-slate-200 mt-0.5">{lang === 'hi' && item.benefit_hi ? item.benefit_hi : item.benefit}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-saffron-50 dark:bg-saffron-950/40 border border-saffron-200 dark:border-saffron-800/60 text-xs text-saffron-900 dark:text-saffron-200 space-y-2">
              <p className="font-bold flex items-center gap-1.5">
                <Icon name="sparkles" className="w-4 h-4 text-saffron-600" />
                <span>{lang === 'hi' ? 'नियम-दर-नियम अपनी पात्रता जांचें और दस्तावेज़ चेकलिस्ट देखें' : 'Check rule-by-rule eligibility and view the full document checklist'}</span>
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                {lang === 'hi' ? 'अपनी प्रोफ़ाइल के आधार पर तुरंत पात्रता जांचने के लिए नीचे क्लिक करें।' : 'Use the deterministic eligibility checker or log in to unlock personalized dashboard matching.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 flex-wrap">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {lang === 'hi' ? 'बंद करें' : 'Close Preview'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = item;
                  onClose();
                  if (onOpenEligibility) onOpenEligibility(target);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Icon name="userCheck" className="w-3.5 h-3.5" />
                <span>{elText.buttonLabel || (lang === 'hi' ? 'क्या मैं पात्र हूँ?' : 'Am I eligible?')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPromptAuth();
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-saffron-500 hover:bg-saffron-600 shadow-sm"
              >
                {lang === 'hi' ? 'लॉग इन करें' : 'Log In'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    // "Am I eligible?" Deterministic Rule Checker & Document Checklist Modal
    export function EligibilityModal({
      opportunity,
      onClose,
      profile,
      onSaveProfile,
      lang = 'en',
      checkedDocs = {},
      toggleDocCheck
    }) {
      const [isEditingProfile, setIsEditingProfile] = useState(false);

      // Identify which of the 6 core fields are missing from the saved profile
      const missingFields = useMemo(() => {
        if (!profile) return ['age', 'educationLevel', 'category', 'state', 'gender', 'incomeRange'];
        const missing = [];
        if (profile.age === undefined || profile.age === null || profile.age === '') missing.push('age');
        if (!profile.educationLevel) missing.push('educationLevel');
        if (!profile.category) missing.push('category');
        if (!profile.state) missing.push('state');
        if (!profile.gender) missing.push('gender');
        const hasInc = Boolean(profile.incomeRange) || (profile.incomeLakh !== undefined && profile.incomeLakh !== null && profile.incomeLakh !== '') || (profile.familyIncomeLakh !== undefined && profile.familyIncomeLakh !== null && profile.familyIncomeLakh !== '');
        if (!hasInc) missing.push('incomeRange');
        return missing;
      }, [profile]);

      const [formValues, setFormValues] = useState({});

      useEffect(() => {
        setIsEditingProfile(false);
        setFormValues({
          age: profile?.age !== undefined && profile?.age !== null ? profile.age : '',
          educationLevel: profile?.educationLevel || '',
          stream: profile?.stream || '',
          category: profile?.category || '',
          state: profile?.state || '',
          gender: profile?.gender || '',
          incomeRange: profile?.incomeRange || ''
        });
      }, [opportunity?.id, profile]);

      useEffect(() => {
        function handleKeyDown(e) {
          if (e.key === 'Escape') onClose();
        }
        if (opportunity) {
          document.addEventListener('keydown', handleKeyDown);
          return () => document.removeEventListener('keydown', handleKeyDown);
        }
      }, [opportunity, onClose]);

      if (!opportunity) return null;

      const t = I18N[lang];
      const elText = t.eligibility || {};
      const evaluation = evaluateEligibility(profile, opportunity);
      const regStatus = getRegistrationStatus(opportunity);
      const itemCheckedDocs = (checkedDocs && checkedDocs[opportunity.id]) || {};
      const docsList = opportunity.documents_required || [];
      const readyDocsCount = docsList.filter((_, idx) => itemCheckedDocs[idx]).length;

      const showForm = missingFields.length > 0 || isEditingProfile;
      const fieldsToShow = isEditingProfile
        ? ['age', 'educationLevel', 'category', 'state', 'gender', 'incomeRange']
        : missingFields;

      const needsStreamInput =
        (fieldsToShow.includes('educationLevel') && formValues.educationLevel === '12th_other') ||
        (!profile?.stream && profile?.educationLevel === '12th_other' && Array.isArray(opportunity.stream) && !opportunity.stream.includes('any'));

      const handleFormSubmit = (e) => {
        e.preventDefault();
        const updates = {};
        fieldsToShow.forEach(field => {
          if (field === 'age') {
            updates.age = formValues.age !== '' ? Number(formValues.age) : '';
          } else {
            updates[field] = formValues[field];
          }
        });
        if (updates.educationLevel === '12th_pcm') {
          updates.stream = 'pcm';
        } else if (needsStreamInput && formValues.stream) {
          updates.stream = formValues.stream;
        } else if (!profile?.stream && updates.educationLevel && updates.educationLevel !== '12th_other') {
          updates.stream = 'any';
        }
        if (onSaveProfile) {
          onSaveProfile(updates);
        }
        setIsEditingProfile(false);
      };

      const verdictConfig = evaluation.verdict === 'eligible'
        ? {
            bg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100',
            iconBg: 'bg-emerald-600 text-white',
            symbol: '✓',
            label: elText.verdictEligible || 'Yes, you are eligible'
          }
        : evaluation.verdict === 'not_eligible'
          ? {
              bg: 'bg-red-50 dark:bg-red-950/60 border-red-300 dark:border-red-700 text-red-900 dark:text-red-100',
              iconBg: 'bg-red-600 text-white',
              symbol: '✗',
              label: elText.verdictNotEligible || 'No, you are not eligible'
            }
          : {
              bg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-100',
              iconBg: 'bg-amber-500 text-white',
              symbol: '?',
              label: elText.verdictCannotConfirm || 'Cannot confirm'
            };

      const opTitle = lang === 'hi' && opportunity.title_hi ? opportunity.title_hi : opportunity.title;
      const lastCheckedDate = opportunity.last_checked || '29 Oct 2026';

      return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-sm animate-fadeIn"
          onClick={onClose}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-navy-100 dark:bg-navy-950 text-navy-800 dark:text-navy-200 border border-navy-200 dark:border-navy-800">
                    {opportunity.category}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {elText.buttonLabel}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-navy-900 dark:text-white mt-1 leading-snug">
                  {opTitle}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {elText.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                aria-label={elText.close}
              >
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            {/* 1. CLEAR VERDICT BANNER AT THE TOP */}
            <div className={`p-4 rounded-2xl border ${verdictConfig.bg} space-y-2`}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${verdictConfig.iconBg}`}>
                    {verdictConfig.symbol}
                  </span>
                  <span className="text-base sm:text-lg font-black tracking-tight">
                    {verdictConfig.label}
                  </span>

                  {/* Closed Opportunity Edge-Case Pill Next to Verdict */}
                  {regStatus.isClosed && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 border border-slate-700 dark:border-slate-300">
                      <Icon name="clock" className="w-3.5 h-3.5" />
                      <span>{elText.applicationsClosed || 'Applications closed'}</span>
                    </span>
                  )}
                </div>

                {missingFields.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className="text-xs font-bold underline hover:opacity-80 cursor-pointer"
                  >
                    {isEditingProfile ? (elText.cancelEdit || 'Cancel') : (elText.editProfileInline || 'Edit profile answers')}
                  </button>
                )}
              </div>

              {evaluation.verdict === 'cannot_confirm' && missingFields.length > 0 && (
                <p className="text-xs opacity-90">
                  {elText.missingFieldsPrompt}
                </p>
              )}
            </div>

            {/* 2. MISSING PROFILE FIELDS FORM (Only asks for missing fields, then saves to profile) */}
            {showForm && (
              <form
                onSubmit={handleFormSubmit}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3 text-xs animate-fadeIn"
              >
                <div className="font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                  <Icon name="userPlus" className="w-4 h-4 text-saffron-500" />
                  <span>
                    {isEditingProfile
                      ? (lang === 'hi' ? 'अपना छात्र विवरण अपडेट करें:' : 'Update your student profile:')
                      : (lang === 'hi' ? 'केवल आवश्यक छूटे हुए विवरण भरें:' : 'Complete only the missing profile fields:')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {fieldsToShow.includes('age') && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 block">
                        {elText.fieldAge} *
                      </label>
                      <input
                        type="number"
                        required
                        min="5"
                        max="60"
                        value={formValues.age}
                        onChange={(e) => setFormValues({ ...formValues, age: e.target.value })}
                        placeholder="e.g. 18"
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {fieldsToShow.includes('educationLevel') && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 block">
                        {elText.fieldEdu} *
                      </label>
                      <select
                        required
                        value={formValues.educationLevel}
                        onChange={(e) => setFormValues({ ...formValues, educationLevel: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="">{lang === 'hi' ? 'चुनें...' : 'Select...'}</option>
                        <option value="10th">{lang === 'hi' ? 'कक्षा 10वीं' : 'Class 10th Pass / Appearing'}</option>
                        <option value="12th_pcm">{lang === 'hi' ? 'कक्षा 12वीं विज्ञान (PCM)' : 'Class 12th Science (PCM)'}</option>
                        <option value="12th_other">{lang === 'hi' ? 'कक्षा 12वीं (बायो/कॉमर्स/आर्ट्स)' : 'Class 12th (Bio / Comm / Arts)'}</option>
                        <option value="iti_diploma">{lang === 'hi' ? 'आईटीआई / डिप्लोमा' : 'ITI / Polytechnic Diploma'}</option>
                        <option value="ug">{lang === 'hi' ? 'स्नातक (UG)' : 'Graduate / Final Year (UG)'}</option>
                        <option value="pg">{lang === 'hi' ? 'स्नातकोत्तर (PG)' : "Postgraduate / Master's (PG)"}</option>
                      </select>
                    </div>
                  )}

                  {needsStreamInput && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 block">
                        {elText.fieldStream} *
                      </label>
                      <select
                        required
                        value={formValues.stream}
                        onChange={(e) => setFormValues({ ...formValues, stream: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="">{lang === 'hi' ? 'संकाय चुनें...' : 'Select stream...'}</option>
                        <option value="pcb">{lang === 'hi' ? 'जीव विज्ञान (PCB)' : 'Science (PCB - Biology)'}</option>
                        <option value="pcm">{lang === 'hi' ? 'गणित (PCM)' : 'Science (PCM - Maths)'}</option>
                        <option value="commerce">{lang === 'hi' ? 'वाणिज्य (Commerce)' : 'Commerce'}</option>
                        <option value="arts">{lang === 'hi' ? 'कला / मानविकी (Arts)' : 'Arts / Humanities'}</option>
                        <option value="any">{lang === 'hi' ? 'अन्य / सामान्य' : 'General / Vocational'}</option>
                      </select>
                    </div>
                  )}

                  {fieldsToShow.includes('category') && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 block">
                        {elText.fieldCategory} *
                      </label>
                      <select
                        required
                        value={formValues.category}
                        onChange={(e) => setFormValues({ ...formValues, category: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="">{lang === 'hi' ? 'चुनें...' : 'Select...'}</option>
                        <option value="General">General</option>
                        <option value="EWS">EWS</option>
                        <option value="OBC">OBC</option>
                        <option value="SC">SC</option>
                        <option value="ST">ST</option>
                        <option value="Minority">Minority</option>
                      </select>
                    </div>
                  )}

                  {fieldsToShow.includes('state') && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 block">
                        {elText.fieldState} *
                      </label>
                      <select
                        required
                        value={formValues.state}
                        onChange={(e) => setFormValues({ ...formValues, state: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="">{lang === 'hi' ? 'चुनें...' : 'Select...'}</option>
                        <option value="all_india">{lang === 'hi' ? 'अखिल भारतीय (All India)' : 'All India (National)'}</option>
                        <option value="delhi">{lang === 'hi' ? 'दिल्ली' : 'Delhi'}</option>
                        <option value="bihar">{lang === 'hi' ? 'बिहार' : 'Bihar'}</option>
                        <option value="up">{lang === 'hi' ? 'उत्तर प्रदेश' : 'Uttar Pradesh'}</option>
                        <option value="maharashtra">{lang === 'hi' ? 'महाराष्ट्र' : 'Maharashtra'}</option>
                        <option value="rajasthan">{lang === 'hi' ? 'राजस्थान' : 'Rajasthan'}</option>
                        <option value="mp">{lang === 'hi' ? 'मध्य प्रदेश' : 'Madhya Pradesh'}</option>
                        <option value="other">{lang === 'hi' ? 'अन्य राज्य / UT' : 'Other State / UT'}</option>
                      </select>
                    </div>
                  )}

                  {fieldsToShow.includes('gender') && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 block">
                        {elText.fieldGender} *
                      </label>
                      <select
                        required
                        value={formValues.gender}
                        onChange={(e) => setFormValues({ ...formValues, gender: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="">{lang === 'hi' ? 'चुनें...' : 'Select...'}</option>
                        <option value="male">{lang === 'hi' ? 'पुरुष (Male)' : 'Male'}</option>
                        <option value="female">{lang === 'hi' ? 'महिला / छात्रा (Female)' : 'Female (Girl Child)'}</option>
                        <option value="other">{lang === 'hi' ? 'अन्य (Other)' : 'Other'}</option>
                      </select>
                    </div>
                  )}

                  {fieldsToShow.includes('incomeRange') && (
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300 block">
                        {elText.fieldIncome} *
                      </label>
                      <select
                        required
                        value={formValues.incomeRange}
                        onChange={(e) => setFormValues({ ...formValues, incomeRange: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="">{lang === 'hi' ? 'चुनें...' : 'Select...'}</option>
                        <option value="below_1.5">{lang === 'hi' ? '₹1.5 लाख/वर्ष तक' : 'Up to ₹1.5 Lakh / year'}</option>
                        <option value="1.5_to_2.5">{lang === 'hi' ? '₹1.5 से ₹2.5 लाख/वर्ष' : '₹1.5 Lakh to ₹2.5 Lakh'}</option>
                        <option value="2.5_to_8">{lang === 'hi' ? '₹2.5 से ₹8 लाख/वर्ष' : '₹2.5 Lakh to ₹8 Lakh'}</option>
                        <option value="above_8">{lang === 'hi' ? '₹8 लाख/वर्ष से अधिक' : 'Above ₹8 Lakh / year'}</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs bg-saffron-500 hover:bg-saffron-600 text-white shadow-sm transition-all cursor-pointer"
                  >
                    {elText.saveAndCheck}
                  </button>
                </div>
              </form>
            )}

            {/* 3. RULE-BY-RULE CHECKLIST */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {elText.rulesHeading}
              </h4>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900/60">
                {evaluation.rules.map((rule) => {
                  const isPass = rule.pass === true;
                  const isFail = rule.pass === false;
                  const isMissingProf = rule.status === 'missing_profile';
                  const rowSymbol = isPass ? '✓' : isFail ? '✗' : (isMissingProf ? '?' : '—');
                  const symbolClass = isPass
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                    : isFail
                      ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border-red-300 dark:border-red-800'
                      : isMissingProf
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700';

                  const ruleName = lang === 'hi' ? (rule.nameHi || rule.name) : rule.name;
                  const studentVal = lang === 'hi' ? (rule.studentValueHi || rule.studentValue) : rule.studentValue;
                  const requiredVal = lang === 'hi' ? (rule.requiredValueHi || rule.requiredValue) : rule.requiredValue;
                  const reasonText = lang === 'hi' ? rule.reasonHi : rule.reasonEn;

                  return (
                    <div key={rule.key || rule.name} className="p-3 sm:p-3.5 flex items-start gap-3 text-xs">
                      <span
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center font-black shrink-0 mt-0.5 ${symbolClass}`}
                      >
                        {rowSymbol}
                      </span>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-extrabold text-slate-900 dark:text-white">
                            {ruleName}
                          </span>
                          <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              <strong className="text-slate-500 dark:text-slate-400">{elText.youLabel}</strong> {studentVal}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-navy-50 dark:bg-navy-950 text-navy-800 dark:text-navy-200 border border-navy-100 dark:border-navy-800">
                              <strong className="opacity-75">{elText.requiredLabel}</strong> {requiredVal}
                            </span>
                          </div>
                        </div>

                        <p className={`text-xs leading-relaxed ${
                          isFail
                            ? 'text-red-700 dark:text-red-300 font-semibold'
                            : isPass
                              ? 'text-emerald-800 dark:text-emerald-300'
                              : isMissingProf
                                ? 'text-amber-800 dark:text-amber-300'
                                : 'text-slate-500 dark:text-slate-400'
                        }`}>
                          {rowSymbol} {reasonText}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. "DOCUMENTS YOU NEED" CHECKLIST (Persists via safeStorage) */}
            {docsList.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <h4 className="font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {elText.docsHeading}
                  </h4>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {readyDocsCount}/{docsList.length} {elText.docsReady}
                  </span>
                </div>

                <div className="space-y-1.5 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                  {docsList.map((doc, idx) => {
                    const isChecked = !!itemCheckedDocs[idx];
                    return (
                      <label
                        key={idx}
                        className="flex items-start gap-2.5 cursor-pointer text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white py-0.5"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleDocCheck && toggleDocCheck(opportunity.id, idx)}
                          className="mt-0.5 w-4 h-4 rounded text-saffron-500 focus:ring-saffron-400 border-slate-300 dark:border-slate-600 dark:bg-slate-700 cursor-pointer shrink-0"
                        />
                        <span className={isChecked ? 'line-through text-slate-400 dark:text-slate-500' : 'font-medium'}>
                          {doc}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. OFFICIAL NOTICE VERIFICATION LINK & LAST CHECKED DATE */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 flex-wrap">
                <Icon name="shieldCheck" className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {elText.checkedOnText} <strong className="text-slate-900 dark:text-white">{lastCheckedDate}</strong>
                </span>
                {isLastCheckedStale(lastCheckedDate) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 text-[10px] font-bold">
                    <Icon name="alertTriangle" className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{lang === 'hi' ? 'पुनः जांच आवश्यक' : 'Needs re-check'}</span>
                  </span>
                )}
              </div>

              {opportunity.link_status === 'broken' ? (
                <div className="inline-flex items-center gap-1.5 flex-wrap px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] font-bold">
                  <Icon name="alertTriangle" className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{lang === 'hi' ? 'लिंक अनुपलब्ध, आधिकारिक पोर्टल पर खोजें' : 'Link unavailable, search on the official portal'}</span>
                  {opportunity.official_url && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      {getDomainFromUrl(opportunity.official_url)}
                    </span>
                  )}
                </div>
              ) : opportunity.official_url ? (
                <div className="inline-flex items-center gap-1.5 flex-wrap shrink-0">
                  <a
                    href={opportunity.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-navy-800 hover:bg-navy-900 dark:bg-saffron-500 dark:hover:bg-saffron-600 transition-colors"
                  >
                    <span>{elText.verifyOfficial}</span>
                    <Icon name="externalLink" className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {getDomainFromUrl(opportunity.official_url)}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    // Login & Profile Setup Modal with Age Collection

export function AuthModal({ isOpen, onClose, onLogin, lang, initialData = null, isEditMode = false }) {
      const [authTab, setAuthTab] = useState(isEditMode ? 'custom' : 'demo');
      const [formData, setFormData] = useState(() => ({
        name: initialData?.name || '',
        age: initialData?.age || 18,
        educationLevel: initialData?.educationLevel || '12th_pcm',
        stream: initialData?.stream || 'pcm',
        state: initialData?.state || 'delhi',
        category: initialData?.category || 'General',
        gender: initialData?.gender || 'male',
        incomeRange: initialData?.incomeRange || '1.5_to_2.5',
        interests: initialData?.interests || 'engineering'
      }));

      useEffect(() => {
        if (!isOpen) return;
        setAuthTab(isEditMode ? 'custom' : 'demo');
        setFormData({
          name: initialData?.name || '',
          age: initialData?.age || 18,
          educationLevel: initialData?.educationLevel || '12th_pcm',
          stream: initialData?.stream || 'pcm',
          state: initialData?.state || 'delhi',
          category: initialData?.category || 'General',
          gender: initialData?.gender || 'male',
          incomeRange: initialData?.incomeRange || '1.5_to_2.5',
          interests: initialData?.interests || 'engineering'
        });
      }, [isOpen, isEditMode, initialData]);

      if (!isOpen) return null;

      // Fixed preset demo student profile: Rohan Kumar, 18, Class 12 PCM, Delhi, OBC, < 3L
      const demoProfile = {
        name: "Rohan Kumar",
        age: 18,
        educationLevel: "12th_pcm",
        stream: "pcm",
        state: "delhi",
        category: "OBC",
        gender: "male",
        incomeRange: "1.5_to_2.5",
        interests: "engineering",
        isSet: true,
        isDemo: true
      };

      const handleCustomSubmit = (e) => {
        e.preventDefault();
        onLogin({
          ...formData,
          name: formData.name.trim() || 'Student',
          age: Number(formData.age) || 18,
          isSet: true,
          isDemo: false
        });
        onClose();
      };

      const handleDemoLogin = () => {
        onLogin(demoProfile);
        onClose();
      };

      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-md overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 my-auto max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-xl font-extrabold text-navy-900 dark:text-white">
                  {isEditMode ? (lang === 'hi' ? 'प्रोफ़ाइल संपादित करें' : 'Edit Student Profile') : (lang === 'hi' ? 'लॉग इन / प्रोफ़ाइल सेटअप' : 'Sign In / Profile Setup')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'hi' ? 'शून्य पासवर्ड • 100% स्थानीय गोपनीयता • शुद्ध इन-मेमोरी मिलान' : 'Zero passwords stored · Pure client-side localStorage eligibility matching'}
                </p>
              </div>
              <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Switcher Tabs */}
            {!isEditMode && (
              <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAuthTab('demo')}
                  className={`py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    authTab === 'demo' ? 'bg-saffron-500 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon name="sparkles" className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'एक-क्लिक डेमो लॉगिन' : 'One-Click Demo Login'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('custom')}
                  className={`py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    authTab === 'custom' ? 'bg-navy-800 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon name="userPlus" className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'कस्टम छात्र प्रोफ़ाइल' : 'Custom Student Profile'}</span>
                </button>
              </div>
            )}

            {/* TAB 1: ONE-CLICK DEMO LOGIN */}
            {authTab === 'demo' && !isEditMode ? (
              <div className="space-y-4 py-2">
                <div className="p-5 rounded-xl bg-gradient-to-br from-navy-900 to-navy-800 text-white border border-navy-700 space-y-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-saffron-500 text-white">
                      {lang === 'hi' ? 'प्रीसेट मूल्यांकन मोड' : 'Preset Evaluator Mode'}
                    </span>
                    <span className="text-xs text-slate-300">{lang === 'hi' ? 'कक्षा 12 अभ्यर्थी' : 'Class 12 Aspirant'}</span>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white">{lang === 'hi' ? 'रोहन कुमार (18 वर्ष)' : 'Rohan Kumar (18 yrs)'}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {lang === 'hi'
                        ? 'आयु 18 · कक्षा 12 PCM · दिल्ली · OBC श्रेणी · पारिवारिक आय ₹1.5–2.5 लाख · इंजीनियरिंग एवं राष्ट्रीय योजनाओं में रुचि'
                        : 'Age 18 · Class 12 PCM · Delhi · OBC Category · Family Income ₹1.5–2.5 Lakh · Interested in Engineering & National Schemes'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-navy-700/80 flex items-center justify-between gap-2 flex-wrap text-xs text-slate-300">
                    <span>{lang === 'hi' ? 'प्रत्यक्ष पात्र मिलान:' : 'Direct 100% eligibility matches:'}</span>
                    <span className="font-bold text-emerald-400">JEE Main, Post-Matric OBC, PM-NAPS, PMIS, SWAYAM</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="w-full py-3.5 rounded-xl text-sm font-bold text-white bg-saffron-500 hover:bg-saffron-600 shadow-md transition-all touch-target flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Icon name="sparkles" className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'रोहन कुमार के रूप में डैशबोर्ड खोलें' : 'Enter Dashboard as Rohan Kumar'}</span>
                </button>
                <p className="text-[11px] text-center text-slate-400">
                  {lang === 'hi'
                    ? 'भरी हुई छात्र प्रोफ़ाइल के साथ बहु-स्तरीय पात्रता मिलान इंजन का तुरंत परीक्षण करता है।'
                    : 'Instantly tests the multi-criteria matching engine with filled student data.'}
                </p>
              </div>
            ) : (
              /* TAB 2: CUSTOM STUDENT SIGN-UP / LOGIN FORM */
              <form onSubmit={handleCustomSubmit} className="space-y-4 text-xs">
                {/* Name & Age */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Full Name (नाम):
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Priya Sharma"
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Age (आयु - वर्ष):
                    </label>
                    <input
                      type="number"
                      required
                      min="10"
                      max="40"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                    />
                  </div>
                </div>

                {/* Education Level & Stream */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Education Level (कक्षा/स्तर):
                    </label>
                    <select
                      value={formData.educationLevel}
                      onChange={(e) => setFormData({ ...formData, educationLevel: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="10th">Class 10th Pass / Appearing</option>
                      <option value="12th_pcm">Class 12th Science (PCM)</option>
                      <option value="12th_other">Class 12th (Arts / Comm / Bio)</option>
                      <option value="iti_diploma">ITI / Polytechnic Diploma</option>
                      <option value="ug">Graduate / Final Year (UG)</option>
                      <option value="pg">Postgraduate / Master's (PG)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Academic Stream (संकाय):
                    </label>
                    <select
                      value={formData.stream}
                      onChange={(e) => setFormData({ ...formData, stream: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="pcm">Science (PCM - Maths)</option>
                      <option value="pcb">Science (PCB - Biology/NEET)</option>
                      <option value="commerce">Commerce</option>
                      <option value="arts">Arts / Humanities</option>
                      <option value="any">General / Vocational</option>
                    </select>
                  </div>
                </div>

                {/* State & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Home State / UT (राज्य):
                    </label>
                    <select
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="all_india">All India (National)</option>
                      <option value="delhi">Delhi</option>
                      <option value="bihar">Bihar</option>
                      <option value="up">Uttar Pradesh</option>
                      <option value="maharashtra">Maharashtra</option>
                      <option value="rajasthan">Rajasthan</option>
                      <option value="mp">Madhya Pradesh</option>
                      <option value="other">Other State / UT</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Social Category (आरक्षण श्रेणी):
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="General">General</option>
                      <option value="EWS">Economically Weaker Section (EWS)</option>
                      <option value="OBC">Other Backward Classes (OBC)</option>
                      <option value="SC">Scheduled Caste (SC)</option>
                      <option value="ST">Scheduled Tribe (ST)</option>
                      <option value="Minority">Minority Community</option>
                    </select>
                  </div>
                </div>

                {/* Gender & Family Income */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Gender (लिंग):
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female (Girl Child)</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Annual Family Income (वार्षिक आय):
                    </label>
                    <select
                      value={formData.incomeRange}
                      onChange={(e) => setFormData({ ...formData, incomeRange: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="below_1.5">Up to ₹1.5 Lakh / year</option>
                      <option value="1.5_to_2.5">₹1.5 Lakh to ₹2.5 Lakh (Post-Matric limit)</option>
                      <option value="2.5_to_8">₹2.5 Lakh to ₹8 Lakh (EWS/OBC-NCL limit)</option>
                      <option value="above_8">Above ₹8 Lakh / year</option>
                    </select>
                  </div>
                </div>

                {/* Primary Interest */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    Primary Career Interest (करियर रुचि):
                  </label>
                  <select
                    value={formData.interests}
                    onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="engineering">Engineering & Technology</option>
                    <option value="medical">Medical & Healthcare</option>
                    <option value="management">Management & Business (MBA)</option>
                    <option value="teaching">Teaching, Research & Lectureship</option>
                    <option value="trades">Vocational Trades & Apprenticeship</option>
                    <option value="defence">Defence & Armed Forces</option>
                    <option value="all">Open to All Opportunities</option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-navy-800 hover:bg-navy-900 dark:bg-saffron-500 dark:hover:bg-saffron-600 shadow-md transition-all touch-target"
                  >
                    {isEditMode ? (lang === 'hi' ? 'परिवर्तन सहेजें' : 'Save Profile Changes') : (lang === 'hi' ? 'डैशबोर्ड में प्रवेश करें' : 'Save & Enter Dashboard')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      );
    }

    // Top Navigation Bar

    // Top Navigation Bar with Global Search Bar, Instant Suggestions, Closing Soon Bell Alerts & View Switcher
