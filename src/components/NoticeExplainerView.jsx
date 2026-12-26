import React, { useState, useEffect } from 'react';
import { I18N } from '../data/i18n';
import { Icon } from './Icons';
import { SCAM_CHECKER_SAMPLES, analyzeNoticeAuthenticity } from '../data/scamSamples';

    export function NoticeExplainerView({ lang, onBackToDashboard }) {
      const t = I18N[lang];
      const [activeSubTab, setActiveSubTab] = useState('scam_checker'); // 'scam_checker' | 'notice_explainer'
      const [inputText, setInputText] = useState(SCAM_CHECKER_SAMPLES[0].text);
      const [analysisResult, setAnalysisResult] = useState(() => analyzeNoticeAuthenticity(SCAM_CHECKER_SAMPLES[0].text, lang));

      // Re-localize analysis results when language changes
      useEffect(() => {
        if (inputText && inputText.trim()) {
          setAnalysisResult(analyzeNoticeAuthenticity(inputText, lang));
        }
      }, [lang]);

      // 5-Bullet Explainer State (from authentic circulars)
      const [selectedCircularId, setSelectedCircularId] = useState(1);

      const handleAnalyze = (textToTest) => {
        const text = textToTest !== undefined ? textToTest : inputText;
        const res = analyzeNoticeAuthenticity(text, lang);
        setAnalysisResult(res);
      };

      const handleLoadSample = (sample) => {
        setInputText(sample.text);
        handleAnalyze(sample.text);
      };

      const handleClear = () => {
        setInputText('');
        setAnalysisResult(null);
      };

      return (
        <div className="space-y-6 animate-fadeIn pb-16">
          {/* Top Bar with Back to Dashboard */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              {onBackToDashboard && (
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors inline-flex items-center gap-1.5 text-xs font-bold"
                  title="Return to discovery feed"
                >
                  <Icon name="chevronLeft" className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}</span>
                </button>
              )}

              <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 hidden sm:block" />

              <div>
                <h1 className="text-xl sm:text-2xl font-black text-navy-900 dark:text-white flex items-center gap-2">
                  <span>{lang === 'hi' ? 'परिपत्र समझें एवं "क्या यह सच है?" जांच' : 'Explain a Notice & "Is this real?" Checker'}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-saffron-500 text-white">
                    {lang === 'hi' ? 'सत्यापन उपकरण' : 'Fraud Guard'}
                  </span>
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'hi' 
                    ? 'छात्रों को फ़र्ज़ी संदेशों, अनधिकृत वेबसाइटों और धोखाधड़ी से बचाने हेतु नियम-आधारित सत्यता विश्लेषक।' 
                    : 'Deterministic rule-based heuristics to protect students from fake WhatsApp forwards, scam registration fees, and phishing portals.'}
                </p>
              </div>
            </div>
          </div>

          {/* Sub-Tab Switcher: "Is this real?" Scam Checker vs 5-Bullet Notice Explainer */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 max-w-md text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveSubTab('scam_checker')}
              className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeSubTab === 'scam_checker'
                  ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon name="shieldCheck" className="w-4 h-4 text-saffron-500" />
              <span>{lang === 'hi' ? '"क्या यह सच है?" जांच' : '"Is this real?" Checker'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('notice_explainer')}
              className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeSubTab === 'notice_explainer'
                  ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon name="fileText" className="w-4 h-4 text-indigo-500" />
              <span>{lang === 'hi' ? '5-बिंदु परिपत्र व्याख्या' : '5-Bullet Notice Explainer'}</span>
            </button>
          </div>

          {/* ========================================================================= */}
          {/* TAB 1: "IS THIS REAL?" SCAM & AUTHENTICITY CHECKER */}
          {/* ========================================================================= */}
          {activeSubTab === 'scam_checker' ? (
            <div className="space-y-6">
              {/* Input Card with 3 One-Click Sample Buttons */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                
                {/* 3 ONE-CLICK SAMPLE BUTTONS */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Icon name="sparkles" className="w-3.5 h-3.5 text-saffron-500" />
                    <span>{lang === 'hi' ? 'परीक्षण हेतु 3 एक-क्लिक उदाहरण (डेमो):' : 'Click to test with 3 live demo samples:'}</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SCAM_CHECKER_SAMPLES.map(sample => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleLoadSample(sample)}
                        className={`p-2.5 rounded-xl text-left border text-xs font-semibold transition-all hover:scale-[1.01] active:scale-[0.99] flex flex-col justify-between gap-1 shadow-xs ${
                          sample.riskExpected === 'high'
                            ? 'bg-red-50/60 dark:bg-red-950/20 border-red-200 dark:border-red-900 text-red-900 dark:text-red-200 hover:border-red-400'
                            : sample.riskExpected === 'medium'
                              ? 'bg-saffron-50/60 dark:bg-saffron-950/20 border-saffron-200 dark:border-saffron-900 text-saffron-900 dark:text-saffron-200 hover:border-saffron-400'
                              : 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200 hover:border-emerald-400'
                        }`}
                      >
                        <span className="font-bold text-[11px] line-clamp-1">
                          {lang === 'hi' ? sample.labelHi : sample.labelEn}
                        </span>
                        <span className="text-[10px] opacity-75 line-clamp-1 font-mono">
                          {sample.text.slice(0, 48)}...
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Paste Textarea */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                      <Icon name="edit" className="w-3.5 h-3.5 text-saffron-500" />
                      <span>{lang === 'hi' ? 'संदेश, परिपत्र या लिंक यहां पेस्ट करें:' : 'Paste notice text, WhatsApp forward, SMS or website link:'}</span>
                    </label>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {inputText.length} {lang === 'hi' ? 'वर्ण' : 'chars'}
                    </span>
                  </div>

                  <textarea
                    value={inputText}
                    onChange={(e) => {
                      setInputText(e.target.value);
                      handleAnalyze(e.target.value);
                    }}
                    placeholder={lang === 'hi' ? 'व्हाट्सएप संदेश, एसएमएस या वेबसाइट लिंक यहां पेस्ट करें (उदा. "पीएम छात्रवृत्ति गारंटी, तुरंत ₹499 भरें")...' : 'Paste WhatsApp message, SMS alert, website link or notice excerpt here (e.g. "PM Scholarship ₹50k guaranteed, pay ₹499 fee")...'}
                    rows={4}
                    className="w-full text-xs sm:text-sm p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-saffron-500/50 font-sans leading-relaxed"
                  />
                </div>

                {/* Control Action Buttons */}
                <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    {lang === 'hi' ? 'साफ़ करें' : 'Clear Text'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAnalyze()}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-saffron-500 hover:bg-saffron-600 text-white shadow-sm transition-all inline-flex items-center gap-1.5"
                  >
                    <Icon name="shieldCheck" className="w-4 h-4" />
                    <span>{lang === 'hi' ? 'सत्यता जांचें' : 'Check Authenticity'}</span>
                  </button>
                </div>
              </div>

              {/* HEURISTIC ANALYSIS OUTPUT DASHBOARD */}
              {analysisResult && (
                <div className="space-y-6 animate-fadeIn">
                  
                  {/* RISK METER GAUGE & CALLOUT */}
                  <div className={`p-5 sm:p-6 rounded-2xl border shadow-sm space-y-4 ${
                    analysisResult.riskLevel === 'high'
                      ? 'bg-red-50/70 dark:bg-red-950/25 border-red-300 dark:border-red-800'
                      : analysisResult.riskLevel === 'medium'
                        ? 'bg-saffron-50/70 dark:bg-saffron-950/25 border-saffron-300 dark:border-saffron-800'
                        : 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                  }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full ${
                            analysisResult.riskLevel === 'high' 
                              ? 'bg-red-600 animate-pulse' 
                              : analysisResult.riskLevel === 'medium' 
                                ? 'bg-saffron-500' 
                                : 'bg-emerald-500'
                          }`} />
                          <h2 className={`text-lg sm:text-xl font-black ${
                            analysisResult.riskLevel === 'high'
                              ? 'text-red-700 dark:text-red-400'
                              : analysisResult.riskLevel === 'medium'
                                ? 'text-saffron-700 dark:text-saffron-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                          }`}>
                            {analysisResult.riskLevel === 'high'
                              ? (lang === 'hi' ? '🔴 उच्च जोखिम: संभावित फ़र्ज़ी / फ़िशिंग संदेश' : '🔴 High Risk: Likely Fraudulent Scheme or Phishing Notice')
                              : analysisResult.riskLevel === 'medium'
                                ? (lang === 'hi' ? '🟡 मध्यम जोखिम: संदिग्ध / असत्यापित तत्व पाए गए' : '🟡 Medium Risk: Unverified / Suspicious Elements Detected')
                                : (lang === 'hi' ? '🟢 निम्न जोखिम: प्रामाणिक सरकारी सूचना पैटर्न' : '🟢 Low Risk: Matches Authentic Official Portal Patterns')}
                          </h2>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {analysisResult.riskLevel === 'high'
                            ? (lang === 'hi' ? 'इस संदेश में धोखाधड़ी और अवैध भुगतान के कई स्पष्ट लक्षण मिले हैं। किसी भी लिंक पर क्लिक न करें और कोई राशि न भेजें।' : 'Multiple severe scam indicators detected (fee demand, shortened URL, fake guarantee). Do NOT pay or submit details.')
                            : analysisResult.riskLevel === 'medium'
                              ? (lang === 'hi' ? 'यह संदेश अनौपचारिक डोमेन या कृत्रिम तात्कालिकता का उपयोग कर रहा है। केवल आधिकारिक .gov.in पोर्टल पर सत्यापन करें।' : 'Notice uses unofficial domains or artificial urgency pressure. Cross-check strictly on official .gov.in portal.')
                              : (lang === 'hi' ? 'संदेश आधिकारिक डोमेन (.gov.in / .nic.in) से मेल खाता है और कोई संदेहास्पद शुल्क मांग नहीं मिली।' : 'No common fraud patterns detected. References authentic statutory portal structure.')}
                        </p>
                      </div>

                      {/* Visual Risk Meter Score */}
                      <div className="shrink-0 text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          {lang === 'hi' ? 'जोखिम सूचकांक' : 'Risk Index'}
                        </span>
                        <div className={`text-3xl font-black ${
                          analysisResult.riskLevel === 'high'
                            ? 'text-red-600 dark:text-red-400'
                            : analysisResult.riskLevel === 'medium'
                              ? 'text-saffron-600 dark:text-saffron-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                        }`}>
                          {analysisResult.riskScore}
                          <span className="text-xs text-slate-400 font-normal">/100</span>
                        </div>
                      </div>
                    </div>

                    {/* 3-SEGMENT RISK METER GAUGE */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                      <div className="grid grid-cols-3 gap-1.5 h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 p-0.5">
                        {/* Segment 1: Low */}
                        <div className={`rounded-l-full transition-all ${
                          analysisResult.riskLevel === 'low'
                            ? 'bg-emerald-500 shadow-md ring-2 ring-emerald-300'
                            : 'bg-emerald-500/30'
                        }`} />
                        {/* Segment 2: Medium */}
                        <div className={`transition-all ${
                          analysisResult.riskLevel === 'medium'
                            ? 'bg-saffron-500 shadow-md ring-2 ring-saffron-300'
                            : 'bg-saffron-500/30'
                        }`} />
                        {/* Segment 3: High */}
                        <div className={`rounded-r-full transition-all ${
                          analysisResult.riskLevel === 'high'
                            ? 'bg-red-500 shadow-md ring-2 ring-red-300'
                            : 'bg-red-500/30'
                        }`} />
                      </div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 px-1">
                        <span className={analysisResult.riskLevel === 'low' ? 'text-emerald-600 font-extrabold' : ''}>
                          {lang === 'hi' ? 'निम्न (सुरक्षित)' : 'Low Risk (Safe)'}
                        </span>
                        <span className={analysisResult.riskLevel === 'medium' ? 'text-saffron-600 font-extrabold' : ''}>
                          {lang === 'hi' ? 'मध्यम (संदेहास्पद)' : 'Medium (Warning)'}
                        </span>
                        <span className={analysisResult.riskLevel === 'high' ? 'text-red-600 font-extrabold' : ''}>
                          {lang === 'hi' ? 'उच्च (फ़र्ज़ी / ख़तरा)' : 'High Risk (Danger)'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* LIST OF RED FLAGS FOUND */}
                  <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <Icon name="alertTriangle" className="w-5 h-5 text-saffron-500" />
                        <h3 className="text-base font-extrabold text-navy-900 dark:text-white">
                          {lang === 'hi' ? 'पाए गए संदेहास्पद लक्षण (Red Flags):' : 'Red Flags Detected:'}
                        </h3>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                        analysisResult.redFlags.length > 0
                          ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}>
                        {analysisResult.redFlags.length} {lang === 'hi' ? 'लक्षण' : analysisResult.redFlags.length === 1 ? 'flag' : 'flags'}
                      </span>
                    </div>

                    {analysisResult.redFlags.length === 0 ? (
                      <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs flex items-start gap-2.5">
                        <Icon name="checkCircle" className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-bold">
                            {lang === 'hi' ? 'कोई सामान्य धोखाधड़ी लक्षण नहीं मिला' : 'No Common Scam Patterns Detected'}
                          </p>
                          <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                            {lang === 'hi'
                              ? 'संदेश में किसी अनाधिकृत शुल्क, गुप्त लिंक या OTP की मांग नहीं है। संदर्भ आधिकारिक पोर्टल (.gov.in / .nic.in) से मिलता है।'
                              : 'The notice does not request suspicious registration fees, hidden bit.ly links, or OTPs. It references recognized statutory portal formats.'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {analysisResult.redFlags.map((flag, idx) => {
                          const flagTitle = lang === 'hi' ? flag.titleHi : flag.titleEn;
                          const flagDesc = lang === 'hi' ? flag.descHi : flag.descEn;

                          return (
                            <div
                              key={idx}
                              className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                                flag.severity === 'critical'
                                  ? 'bg-red-50/60 dark:bg-red-950/20 border-red-300 dark:border-red-800'
                                  : 'bg-saffron-50/60 dark:bg-saffron-950/20 border-saffron-300 dark:border-saffron-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${flag.severity === 'critical' ? 'bg-red-600' : 'bg-saffron-500'}`} />
                                  <strong className="text-slate-900 dark:text-white font-extrabold">
                                    {flagTitle}
                                  </strong>
                                </div>
                                <span className={`px-2 py-0.2 rounded-full text-[10px] font-bold uppercase ${
                                  flag.severity === 'critical'
                                    ? 'bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-200'
                                    : 'bg-saffron-200 text-saffron-900 dark:bg-saffron-900 dark:text-saffron-200'
                                }`}>
                                  {flag.severity}
                                </span>
                              </div>

                              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                {flagDesc}
                              </p>

                              {flag.snippet && (
                                <div className="p-2 rounded-lg bg-black/5 dark:bg-white/5 font-mono text-[11px] text-slate-800 dark:text-slate-200 border border-black/5 dark:border-white/5">
                                  <span className="text-slate-400 select-none mr-1.5">{lang === 'hi' ? 'संदेहास्पद अंश:' : 'Snippet:'}</span>
                                  <mark className="bg-yellow-200 dark:bg-yellow-900/60 dark:text-yellow-200 px-1 rounded">
                                    "{flag.snippet}"
                                  </mark>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* "WHAT TO DO" BOX (Immediate Action & Reporting Guide) */}
                  <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-navy-900 to-slate-900 text-white border border-navy-800 shadow-md space-y-4">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
                      <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                        <Icon name="shieldCheck" className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-white">
                          {lang === 'hi' ? 'आगे क्या करें? सुरक्षा निर्देश एवं साइबर हेल्पलाइन' : 'What to Do: Verification & Cyber Reporting Guide'}
                        </h3>
                        <p className="text-xs text-slate-300">
                          {lang === 'hi' ? 'धोखाधड़ी से बचने और अपराधियों की शिकायत दर्ज कराने हेतु 3 कदम:' : 'Follow these 3 statutory steps to safeguard yourself and report fraudsters:'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {/* Step 1: Verify on Official Portal */}
                      <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                        <div className="flex items-center gap-2 text-saffron-400 font-extrabold text-sm">
                          <span>1.</span>
                          <span>{lang === 'hi' ? 'आधिकारिक पोर्टल पर जांचें' : 'Verify on .gov.in Only'}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">
                          {lang === 'hi' 
                            ? 'संदेश में दिए लिंक पर क्लिक न करें। ब्राउज़र में सीधे .gov.in या .nic.in पोर्टल खोलकर अधिसूचना की जांच करें।' 
                            : 'Never click links in WhatsApp forwards. Open your browser and navigate directly to statutory .gov.in / .nic.in portals.'}
                        </p>
                      </div>

                      {/* Step 2: Never Pay Fees */}
                      <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                        <div className="flex items-center gap-2 text-red-400 font-extrabold text-sm">
                          <span>2.</span>
                          <span>{lang === 'hi' ? 'कभी भी पैसे न दें' : 'Never Pay Mediation Fees'}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">
                          {lang === 'hi' 
                            ? 'केंद्र सरकार की छात्रवृत्ति (NSP, PMIS) 100% निःशुल्क है। पैसे देकर किसी भी योजना में चयन की गारंटी नहीं मिलती।' 
                            : 'Central scholarships (NSP) and DBT allowances are 100% free. No agent or fee can guarantee admission or scholarship credit.'}
                        </p>
                      </div>

                      {/* Step 3: Report to Cybercrime 1930 */}
                      <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                        <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-sm">
                          <span>3.</span>
                          <span>{lang === 'hi' ? 'साइबर हेल्पलाइन 1930 पर रिपोर्ट करें' : 'Report to Cybercrime / 1930'}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">
                          {lang === 'hi' 
                            ? 'फ़र्ज़ी संदेशों और साइबर अपराध की शिकायत राष्ट्रीय साइबर अपराध पोर्टल पर दर्ज करें:' 
                            : 'Report scam notices immediately to the Ministry of Home Affairs:'}
                        </p>
                        <div className="pt-1 flex items-center gap-2 flex-wrap">
                          <a
                            href="https://cybercrime.gov.in"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1 transition-colors"
                          >
                            <span>cybercrime.gov.in</span>
                            <Icon name="externalLink" className="w-3 h-3" />
                          </a>
                          <span className="px-2.5 py-1 rounded-lg bg-white/10 text-white font-bold">
                            📞 {lang === 'hi' ? 'हेल्पलाइन: 1930' : 'Helpline: 1930'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* MANDATORY DISCLAIMER BOX */}
                  <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed flex items-start gap-2">
                    <Icon name="alertTriangle" className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <p>
                      <strong>{lang === 'hi' ? 'अस्वीकरण:' : 'Disclaimer:'}</strong>{' '}
                      {lang === 'hi'
                        ? 'यह "क्या यह सच है?" सत्यता जांच उपकरण सामान्य धोखाधड़ी और फ़िशिंग पैटर्न की पहचान करने के लिए नियम-आधारित तकनीक का उपयोग करता है। यह एक शैक्षणिक मार्गदर्शिका है, कानूनी प्रमाण नहीं। किसी भी वित्तीय या शैक्षणिक निर्णय से पूर्व आधिकारिक .gov.in या .nic.in पोर्टल पर अवश्य सत्यापन करें।'
                        : 'This "Is this real?" authenticity checker uses deterministic heuristic rules to flag common scam, phishing, and fake notice patterns. It serves as an educational screening guide, not an absolute legal determination. Always cross-reference notices directly with official statutory portals ending in .gov.in or .nic.in before submitting applications or fees.'}
                    </p>
                  </div>

                </div>
              )}
            </div>
          ) : (
            /* ========================================================================= */
            /* TAB 2: 5-BULLET PLAIN-LANGUAGE NOTICE EXPLAINER (Authentic Circulars) */
            /* ========================================================================= */
            <div className="space-y-6">
              {/* Preloaded Authentic Circular Selector */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  {lang === 'hi' ? 'विश्लेषण हेतु आधिकारिक परिपत्र चुनें:' : 'Select official gazette circular to analyze in 5 bullets:'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCircularId(1)}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                      selectedCircularId === 1
                        ? 'bg-navy-50 text-navy-900 dark:bg-navy-950 dark:text-white border-navy-300 dark:border-navy-700 ring-1 ring-navy-500/20'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span>{lang === 'hi' ? '1. प्रधानमंत्री इंटर्नशिप योजना (PMIS) 2026-27 अधिसूचना' : "1. Prime Minister's Internship Scheme (PMIS) 2026 Notification"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCircularId(2)}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                      selectedCircularId === 2
                        ? 'bg-navy-50 text-navy-900 dark:bg-navy-950 dark:text-white border-navy-300 dark:border-navy-700 ring-1 ring-navy-500/20'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span>{lang === 'hi' ? '2. NTA जेईई (मेन) 2027 सत्र-1 आधिकारिक सार्वजनिक सूचना' : '2. NTA JEE Main 2027 Session-1 Public Notice'}</span>
                  </button>
                </div>
              </div>

              {/* 5-Bullet Analysis Card */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-2">
                  <div>
                    <h3 className="text-lg font-black text-navy-900 dark:text-white">
                      {selectedCircularId === 1
                        ? (lang === 'hi' ? 'प्रधानमंत्री इंटर्नशिप योजना (PMIS) — 5-बिंदु विश्लेषण' : "Prime Minister's Internship Scheme (PMIS) — 5-Bullet Breakdown")
                        : (lang === 'hi' ? 'NTA जेईई मेन 2027 (सत्र-1) — 5-बिंदु विश्लेषण' : 'NTA JEE Main 2027 (Session 1) — 5-Bullet Breakdown')}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {lang === 'hi' ? 'जटिल 40-पेज परिपत्र का सरल, स्पष्ट और बिंदुवार सारांश' : 'Simplified plain-language summary of complex 40-page departmental gazette'}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 inline-flex items-center gap-1">
                    <Icon name="shieldCheck" className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? '100% सरकारी प्रमाणित' : '100% Gazette Verified'}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Bullet 1: Who can apply */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="font-extrabold text-navy-900 dark:text-white text-xs block">
                      1. {lang === 'hi' ? 'कौन आवेदन कर सकता है (पात्रता):' : 'Who Can Apply:'}
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedCircularId === 1
                        ? (lang === 'hi' ? '18-25 वर्ष के भारतीय युवा जिन्होंने 10वीं, 12वीं, आईटीआई, डिप्लोमा या सामान्य स्नातक (BA/BSc/BCom) उत्तीर्ण किया हो। वार्षिक पारिवारिक आय ₹12 लाख से कम।' : 'Indian citizens aged 18–25 who have passed 10th, 12th, ITI, Diploma, or non-technical Graduation (BA/BSc/BCom). Annual family income under ₹12 Lakh.')
                        : (lang === 'hi' ? 'वर्ष 2025 या 2026 में 12वीं कक्षा (PCM) उत्तीर्ण या 2027 में परीक्षा दे रहे छात्र। कोई ऊपरी आयु सीमा नहीं।' : 'Passed Class 12 in 2025/2026 or appearing in 2027 with Physics, Chemistry, and Mathematics (PCM). No upper age limit.')}
                    </p>
                  </div>

                  {/* Bullet 2: Benefit */}
                  <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 space-y-1">
                    <span className="font-extrabold text-emerald-900 dark:text-emerald-300 text-xs block">
                      2. {lang === 'hi' ? 'वित्तीय लाभ एवं वजीफा:' : 'Benefit & Financial Grant:'}
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedCircularId === 1
                        ? (lang === 'hi' ? 'प्रतिमाह ₹9,000 वजीफा (₹8,100 DBT + ₹900 CSR) + कार्यस्थल पर ₹6,000 एकमुश्त सहायता अनुदान + शीर्ष 500 कंपनियों में अनुभव।' : 'Monthly stipend ₹9,000 (₹8,100 Central DBT + ₹900 CSR) + ₹6,000 joining grant, plus 6-9 months training in top 500 companies.')
                        : (lang === 'hi' ? 'एनआईटी (NITs), आईआईआईटी (IIITs) और सीएफटीआई (CFTIs) में बी.टेक प्रवेश व जेईई एडवांस्ड हेतु पात्रता।' : 'Admission to B.E./B.Tech programmes at NITs, IIITs, CFTIs, and qualifying gate for JEE Advanced (IITs).')}
                    </p>
                  </div>

                  {/* Bullet 3: Key Dates */}
                  <div className="p-4 rounded-xl bg-saffron-50/50 dark:bg-saffron-950/20 border border-saffron-100 dark:border-saffron-900 space-y-1">
                    <span className="font-extrabold text-saffron-900 dark:text-saffron-300 text-xs block">
                      3. {lang === 'hi' ? 'महत्वपूर्ण समय-सीमा:' : 'Registration Deadline:'}
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-semibold">
                      {selectedCircularId === 1
                        ? (lang === 'hi' ? 'पंजीकरण: 12 अक्टूबर से 15 नवंबर 2026 (रात 11:59 बजे तक)।' : 'Registration Window: 12 October 2026 to 15 November 2026 (11:59 PM IST).')
                        : (lang === 'hi' ? 'पंजीकरण: 24 अक्टूबर 2026 से 22 नवंबर 2026 (रात 11:50 बजे तक)। परीक्षा जनवरी 2027 में।' : 'Registration Closes: 22 November 2026 (11:50 PM). Examination scheduled in late January 2027.')}
                    </p>
                  </div>

                  {/* Bullet 4: Mandatory Documents */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="font-extrabold text-navy-900 dark:text-white text-xs block">
                      4. {lang === 'hi' ? 'आवश्यक दस्तावेज:' : 'Mandatory Documents Checklist:'}
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedCircularId === 1
                        ? (lang === 'hi' ? 'आधार कार्ड (e-KYC हेतु), 10वीं/12वीं अंकतालिका, आधार-सीडेड बैंक खाता, ₹12 लाख से कम आय का स्व-घोषणा पत्र।' : 'Aadhaar Card (for OTP e-KYC), 10th/12th marksheets, Aadhaar-seeded active bank passbook, self-declaration income certificate.')
                        : (lang === 'hi' ? 'आधार कार्ड, 10वीं व 12वीं अंकतालिका/रोल नंबर स्लिप, पासपोर्ट फोटो और हस्ताक्षर की स्कैन कॉपी।' : 'Aadhaar Card, Class 10th & 12th marksheet/roll number slip, scanned passport photograph and signature.')}
                    </p>
                  </div>
                </div>

                {/* Bullet 5: How to apply */}
                <div className="p-4 rounded-xl bg-navy-50 dark:bg-navy-950/40 border border-navy-200 dark:border-navy-800 space-y-1.5 text-xs">
                  <span className="font-extrabold text-navy-900 dark:text-white text-xs block">
                    5. {lang === 'hi' ? 'आवेदन कैसे करें (चरणबद्ध प्रक्रिया):' : 'How to Apply (Official Steps):'}
                  </span>
                  <ol className="list-decimal list-inside space-y-1 text-slate-700 dark:text-slate-300">
                    {selectedCircularId === 1 ? (
                      <>
                        <li>{lang === 'hi' ? 'सीधे आधिकारिक पोर्टल https://pminternship.mca.gov.in पर जाएं।' : 'Visit strictly the official portal at https://pminternship.mca.gov.in.'}</li>
                        <li>{lang === 'hi' ? 'आधार नंबर दर्ज कर ओटीपी e-KYC सत्यापन पूर्ण करें।' : 'Complete instant mobile Aadhaar OTP e-KYC verification.'}</li>
                        <li>{lang === 'hi' ? 'अपनी योग्यताएं दर्ज करें और 5 पसंदीदा उद्योग क्षेत्र व जिले चुनें।' : 'Fill in profile, qualifications, and choose up to 5 preferred sectors and districts.'}</li>
                        <li>{lang === 'hi' ? 'निःशुल्क आवेदन सबमिट करें (कोई मध्यस्थता शुल्क नहीं है)।' : 'Submit application completely free (no fee or offline agent exists).'}</li>
                      </>
                    ) : (
                      <>
                        <li>{lang === 'hi' ? 'पोर्टल jeemain.nta.nic.in पर जाएं और "New Candidate Registration" चुनें।' : 'Visit official portal jeemain.nta.nic.in and click New Candidate Registration.'}</li>
                        <li>{lang === 'hi' ? 'आधार या डिजिलॉकर से प्रमाणीकरण कर आवेदन पत्र भरें।' : 'Authenticate using Aadhaar or DigiLocker and fill educational details.'}</li>
                        <li>{lang === 'hi' ? 'फोटो व हस्ताक्षर अपलोड कर केवल आधिकारिक पोर्टल पर परीक्षा शुल्क जमा करें।' : 'Upload photo/signature and pay official exam fee via portal gateway.'}</li>
                      </>
                    )}
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }


    // Footer component
