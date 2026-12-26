import React, { useState, useEffect, useMemo } from 'react';
import { Icon } from './Icons';
import {
  JEE_MARKS_FOR_PERCENTILE,
  JEE_PERCENTILE_TO_AIR,
  JEE_QUALIFYING_CUTOFF,
  NEET_MARKS_TO_RANK,
  NEET_MARKS_ORDERED,
  predictJeePercentile,
  predictJeeAir,
  predictNeetRank,
  getNeetRankMeaning,
} from '../data/predictors';

    export function JeeMarksPercentileChart({ diffIdx, marks, percentileResult, lang }) {
      const pcts = [90, 91, 92, 93, 94, 95, 96, 97, 98, 98.5, 99];
      const diffColors = ['#10b981', '#f59e0b', '#6366f1'];
      const diffLabels = [
        lang === 'hi' ? 'सरल (24 जन. शि.-2)' : 'Easy (24 Jan S2)',
        lang === 'hi' ? 'मध्यम (21 जन. शि.-1)' : 'Moderate (21 Jan S1)',
        lang === 'hi' ? 'कठिन (22 जन. शि.-2)' : 'Difficult (22 Jan S2)'
      ];

      const width = 580;
      const height = 240;
      const padLeft = 45;
      const padRight = 30;
      const padTop = 25;
      const padBottom = 35;

      const plotW = width - padLeft - padRight;
      const plotH = height - padTop - padBottom;

      const minX = 60;
      const maxX = 210;
      const minY = 89.5;
      const maxY = 99.5;

      const getX = (m) => padLeft + Math.max(0, Math.min(plotW, ((m - minX) / (maxX - minX)) * plotW));
      const getY = (p) => padTop + plotH - Math.max(0, Math.min(plotH, ((p - minY) / (maxY - minY)) * plotH));

      const polylines = [0, 1, 2].map(idx => {
        const pts = pcts.map(p => {
          const m = JEE_MARKS_FOR_PERCENTILE.rows[p][idx];
          return `${getX(m)},${getY(p)}`;
        }).join(' ');
        return { idx, pts };
      });

      const hasValidPoint = percentileResult && percentileResult.status === 'in_range' && percentileResult.pct !== null;
      const userX = getX(marks);
      const userY = hasValidPoint ? getY(percentileResult.pct) : null;

      const xTicks = [60, 80, 100, 120, 140, 160, 180, 200];
      const yTicks = [90, 92, 94, 96, 98, 99];

      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <span className="font-extrabold text-slate-700 dark:text-slate-300">
              {lang === 'hi' ? 'अंक बनाम पर्सेंटाइल तुलना वक्र:' : 'Marks vs Percentile Shift Curves:'}
            </span>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              {[0, 1, 2].map(idx => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: diffColors[idx] }}
                  />
                  <span className={diffIdx === idx ? 'font-extrabold text-navy-900 dark:text-white underline decoration-2' : 'text-slate-500'}>
                    {diffLabels[idx]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full overflow-x-auto bg-slate-50 dark:bg-slate-900/80 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[480px] max-w-full font-mono text-[10px]">
              {yTicks.map(yVal => (
                <g key={`y-${yVal}`}>
                  <line
                    x1={padLeft}
                    y1={getY(yVal)}
                    x2={width - padRight}
                    y2={getY(yVal)}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeDasharray="2,2"
                  />
                  <text
                    x={padLeft - 6}
                    y={getY(yVal) + 3}
                    textAnchor="end"
                    fill="currentColor"
                    className="text-slate-400 dark:text-slate-500 font-sans"
                  >
                    {yVal}%
                  </text>
                </g>
              ))}

              {xTicks.map(xVal => (
                <g key={`x-${xVal}`}>
                  <line
                    x1={getX(xVal)}
                    y1={padTop}
                    x2={getX(xVal)}
                    y2={height - padBottom}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeDasharray="2,2"
                  />
                  <text
                    x={getX(xVal)}
                    y={height - padBottom + 14}
                    textAnchor="middle"
                    fill="currentColor"
                    className="text-slate-400 dark:text-slate-500 font-sans"
                  >
                    {xVal}m
                  </text>
                </g>
              ))}

              <text
                x={padLeft + plotW / 2}
                y={height - 6}
                textAnchor="middle"
                fill="currentColor"
                className="text-slate-500 font-sans font-bold text-[10px]"
              >
                {lang === 'hi' ? 'प्राप्तांक (300 में से)' : 'Total Marks (Out of 300)'}
              </text>

              <text
                x={12}
                y={padTop + plotH / 2}
                textAnchor="middle"
                transform={`rotate(-90, 12, ${padTop + plotH / 2})`}
                fill="currentColor"
                className="text-slate-500 font-sans font-bold text-[10px]"
              >
                {lang === 'hi' ? 'पर्सेंटाइल %' : 'Percentile %'}
              </text>

              {polylines.map(({ idx, pts }) => {
                const isSelected = diffIdx === idx;
                return (
                  <polyline
                    key={idx}
                    fill="none"
                    stroke={diffColors[idx]}
                    strokeWidth={isSelected ? 3.5 : 1.5}
                    strokeOpacity={isSelected ? 1 : 0.4}
                    strokeDasharray={isSelected ? 'none' : '3,2'}
                    points={pts}
                  />
                );
              })}

              {pcts.map(p => {
                const m = JEE_MARKS_FOR_PERCENTILE.rows[p][diffIdx];
                return (
                  <circle
                    key={p}
                    cx={getX(m)}
                    cy={getY(p)}
                    r={3}
                    fill={diffColors[diffIdx]}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                );
              })}

              {hasValidPoint && userY !== null && (
                <g>
                  <line
                    x1={userX}
                    y1={height - padBottom}
                    x2={userX}
                    y2={userY}
                    stroke={diffColors[diffIdx]}
                    strokeWidth={1.5}
                    strokeDasharray="3,3"
                  />
                  <line
                    x1={padLeft}
                    y1={userY}
                    x2={userX}
                    y2={userY}
                    stroke={diffColors[diffIdx]}
                    strokeWidth={1.5}
                    strokeDasharray="3,3"
                  />
                  <circle
                    cx={userX}
                    cy={userY}
                    r={9}
                    fill={diffColors[diffIdx]}
                    fillOpacity={0.25}
                    className="animate-ping"
                  />
                  <circle
                    cx={userX}
                    cy={userY}
                    r={6}
                    fill={diffColors[diffIdx]}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                  <g transform={`translate(${Math.max(padLeft + 60, Math.min(width - padRight - 60, userX))}, ${Math.max(padTop + 15, userY - 14)})`}>
                    <rect
                      x={-55}
                      y={-12}
                      width={110}
                      height={20}
                      rx={6}
                      className="fill-navy-900 text-white dark:fill-white"
                    />
                    <text
                      x={0}
                      y={2}
                      textAnchor="middle"
                      className="fill-white dark:fill-navy-900 font-sans font-extrabold text-[10px]"
                    >
                      {marks}m → {percentileResult.pct.toFixed(2)}%
                    </text>
                  </g>
                </g>
              )}
            </svg>
          </div>
        </div>
      );
    }

    // =========================================================================
    // LINE CHART COMPONENT: NEET UG MARKS VS RANK (LOG SCALE ON RANK)
    // =========================================================================
    export function NeetMarksRankChart({ diffIdx, marks, rankResult, lang }) {
      const diffColors = ['#10b981', '#f59e0b', '#6366f1'];
      const diffLabels = [
        lang === 'hi' ? 'सरल (Re-NEET 2026)' : 'Easy (Re-NEET 2026)',
        lang === 'hi' ? 'मध्यम (अनुमानित)' : 'Moderate (Estimated)',
        lang === 'hi' ? 'कठिन (NEET UG 2025)' : 'Difficult (NEET UG 2025)'
      ];

      const width = 580;
      const height = 240;
      const padLeft = 60;
      const padRight = 30;
      const padTop = 25;
      const padBottom = 35;

      const plotW = width - padLeft - padRight;
      const plotH = height - padTop - padBottom;

      const minMarks = 100;
      const maxMarks = 720;

      // Log rank bounds: 5 (top) to 2,000,000 (bottom)
      const minLog = Math.log10(5);
      const maxLog = Math.log10(2000000);

      const getX = (m) => padLeft + Math.max(0, Math.min(plotW, ((m - minMarks) / (maxMarks - minMarks)) * plotW));
      const getY = (r) => {
        if (!r || r <= 0) return null;
        const logVal = Math.log10(r);
        return padTop + Math.max(0, Math.min(plotH, ((logVal - minLog) / (maxLog - minLog)) * plotH));
      };

      // Build SVG Polyline Points for 3 difficulty levels (omitting null points)
      const polylines = [0, 1, 2].map(idx => {
        const pts = [];
        for (const m of NEET_MARKS_ORDERED) {
          const r = NEET_MARKS_TO_RANK.rows[m][idx];
          if (r !== null) {
            pts.push(`${getX(m)},${getY(r)}`);
          }
        }
        return { idx, ptsStr: pts.join(' ') };
      });

      // User Highlight Point
      const hasValidPoint = rankResult && rankResult.status === 'in_range' && rankResult.rank;
      const userX = getX(marks);
      const userY = hasValidPoint ? getY(rankResult.rank) : null;

      // X Grid ticks: marks
      const xTicks = [100, 200, 300, 400, 500, 600, 700];
      // Y Grid ticks: log scale ranks
      const yTicks = [
        { rank: 10, label: '10' },
        { rank: 100, label: '100' },
        { rank: 1000, label: '1k' },
        { rank: 10000, label: '10k' },
        { rank: 100000, label: '100k' },
        { rank: 1000000, label: '1M' }
      ];

      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <span className="font-extrabold text-slate-700 dark:text-slate-300">
              {lang === 'hi' ? 'अंक बनाम रैंक वक्र (लॉग स्केल):' : 'Marks vs Rank Curves (Log Scale on Rank):'}
            </span>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              {[0, 1, 2].map(idx => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: diffColors[idx] }}
                  />
                  <span className={diffIdx === idx ? 'font-extrabold text-navy-900 dark:text-white underline decoration-2' : 'text-slate-500'}>
                    {diffLabels[idx]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full overflow-x-auto bg-slate-50 dark:bg-slate-900/80 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[480px] max-w-full font-mono text-[10px]">
              {/* Y Grid Lines (Log Rank) */}
              {yTicks.map(({ rank, label }) => {
                const yPos = getY(rank);
                return (
                  <g key={`y-${rank}`}>
                    <line
                      x1={padLeft}
                      y1={yPos}
                      x2={width - padRight}
                      y2={yPos}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeDasharray="2,2"
                    />
                    <text
                      x={padLeft - 6}
                      y={yPos + 3}
                      textAnchor="end"
                      fill="currentColor"
                      className="text-slate-400 dark:text-slate-500 font-sans"
                    >
                      AIR {label}
                    </text>
                  </g>
                );
              })}

              {/* X Grid Lines (Marks) */}
              {xTicks.map(xVal => (
                <g key={`x-${xVal}`}>
                  <line
                    x1={getX(xVal)}
                    y1={padTop}
                    x2={getX(xVal)}
                    y2={height - padBottom}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeDasharray="2,2"
                  />
                  <text
                    x={getX(xVal)}
                    y={height - padBottom + 14}
                    textAnchor="middle"
                    fill="currentColor"
                    className="text-slate-400 dark:text-slate-500 font-sans"
                  >
                    {xVal}m
                  </text>
                </g>
              ))}

              {/* Axis Labels */}
              <text
                x={padLeft + plotW / 2}
                y={height - 6}
                textAnchor="middle"
                fill="currentColor"
                className="text-slate-500 font-sans font-bold text-[10px]"
              >
                {lang === 'hi' ? 'प्राप्तांक (720 में से)' : 'Total Marks (Out of 720)'}
              </text>

              <text
                x={14}
                y={padTop + plotH / 2}
                textAnchor="middle"
                transform={`rotate(-90, 14, ${padTop + plotH / 2})`}
                fill="currentColor"
                className="text-slate-500 font-sans font-bold text-[10px]"
              >
                {lang === 'hi' ? 'ऑल इंडिया रैंक (लॉग स्केल)' : 'All India Rank (Log Scale)'}
              </text>

              {/* Polylines for 3 shifts */}
              {polylines.map(({ idx, ptsStr }) => {
                const isSelected = diffIdx === idx;
                return (
                  <polyline
                    key={idx}
                    fill="none"
                    stroke={diffColors[idx]}
                    strokeWidth={isSelected ? 3.5 : 1.5}
                    strokeOpacity={isSelected ? 1 : 0.4}
                    strokeDasharray={isSelected ? 'none' : '3,2'}
                    points={ptsStr}
                  />
                );
              })}

              {/* Points for selected difficulty */}
              {NEET_MARKS_ORDERED.map(m => {
                const r = NEET_MARKS_TO_RANK.rows[m][diffIdx];
                if (r === null) return null;
                return (
                  <circle
                    key={m}
                    cx={getX(m)}
                    cy={getY(r)}
                    r={3}
                    fill={diffColors[diffIdx]}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                );
              })}

              {/* Highlighted User Position Point */}
              {hasValidPoint && userY !== null && (
                <g>
                  <line
                    x1={userX}
                    y1={height - padBottom}
                    x2={userX}
                    y2={userY}
                    stroke={diffColors[diffIdx]}
                    strokeWidth={1.5}
                    strokeDasharray="3,3"
                  />
                  <line
                    x1={padLeft}
                    y1={userY}
                    x2={userX}
                    y2={userY}
                    stroke={diffColors[diffIdx]}
                    strokeWidth={1.5}
                    strokeDasharray="3,3"
                  />
                  <circle
                    cx={userX}
                    cy={userY}
                    r={9}
                    fill={diffColors[diffIdx]}
                    fillOpacity={0.25}
                    className="animate-ping"
                  />
                  <circle
                    cx={userX}
                    cy={userY}
                    r={6}
                    fill={diffColors[diffIdx]}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                  <g transform={`translate(${Math.max(padLeft + 65, Math.min(width - padRight - 65, userX))}, ${Math.max(padTop + 15, userY - 14)})`}>
                    <rect
                      x={-60}
                      y={-12}
                      width={120}
                      height={20}
                      rx={6}
                      className="fill-navy-900 text-white dark:fill-white"
                    />
                    <text
                      x={0}
                      y={2}
                      textAnchor="middle"
                      className="fill-white dark:fill-navy-900 font-sans font-extrabold text-[10px]"
                    >
                      {marks}m → AIR ~{rankResult.rank.toLocaleString('en-IN')}
                    </text>
                  </g>
                </g>
              )}
            </svg>
          </div>
        </div>
      );
    }

    // =========================================================================
    // JEE MAIN PREDICTOR VIEW COMPONENT
    // =========================================================================
    export function JeeMainPredictor({ lang, userCategory = 'General', onSaveEstimate, onOpenAuth }) {
      const meta = JEE_MARKS_FOR_PERCENTILE.meta;
      const [diffIdx, setDiffIdx] = useState(1); // 0: Easy, 1: Moderate, 2: Difficult
      const [marks, setMarks] = useState(150);
      const [saveSuccess, setSaveSuccess] = useState(false);
      const [category, setCategory] = useState(() => {
        if (!userCategory) return 'General/UR';
        const uc = String(userCategory).toUpperCase();
        if (uc.includes('OBC')) return 'OBC-NCL';
        if (uc.includes('EWS')) return 'GEN-EWS';
        if (uc.includes('SC')) return 'SC';
        if (uc.includes('ST')) return 'ST';
        return 'General/UR';
      });

      useEffect(() => {
        if (userCategory) {
          const uc = String(userCategory).toUpperCase();
          if (uc.includes('OBC')) setCategory('OBC-NCL');
          else if (uc.includes('EWS')) setCategory('GEN-EWS');
          else if (uc.includes('SC')) setCategory('SC');
          else if (uc.includes('ST')) setCategory('ST');
          else setCategory('General/UR');
        }
      }, [userCategory]);

      const percentileResult = useMemo(() => {
        return predictJeePercentile(Number(marks) || 0, diffIdx);
      }, [marks, diffIdx]);

      const airResult = useMemo(() => {
        return predictJeeAir(percentileResult.pct, percentileResult.status);
      }, [percentileResult]);

      const activeCutoff = useMemo(() => {
        return JEE_QUALIFYING_CUTOFF.find(c => c.cat === category) || JEE_QUALIFYING_CUTOFF[0];
      }, [category]);

      const qualifiesStatus = useMemo(() => {
        if (percentileResult.status === 'above') {
          return { qualifies: true, text: lang === 'hi' ? 'जेईई एडवांस्ड हेतु अर्हता प्राप्त' : 'Likely Qualifies for JEE Advanced' };
        }
        if (percentileResult.status === 'below') {
          if (activeCutoff.y2026 < 90) {
            return {
              qualifies: null,
              text: lang === 'hi' 
                ? `${category} कटऑफ (${activeCutoff.y2026.toFixed(2)}) 90 पर्सेंटाइल से नीचे है। यदि आपके अंक ~50+ हैं तो आप योग्य हो सकते हैं।` 
                : `${category} cutoff (${activeCutoff.y2026.toFixed(2)}) is under 90%ile. You may qualify under category quota if marks are ~50+.`
            };
          }
          return { qualifies: false, text: lang === 'hi' ? 'कटऑफ से कम (अर्हता नहीं)' : 'Below 2026 Qualifying Cutoff' };
        }
        if (percentileResult.pct >= activeCutoff.y2026) {
          return { qualifies: true, text: lang === 'hi' ? 'जेईई एडवांस्ड हेतु अर्हता प्राप्त' : 'Likely Qualifies for JEE Advanced' };
        }
        return { qualifies: false, text: lang === 'hi' ? 'कटऑफ से कम (अर्हता नहीं)' : 'Below 2026 Qualifying Cutoff' };
      }, [percentileResult, activeCutoff, category, lang]);

      const handleMarksChange = (val) => {
        const num = Math.max(0, Math.min(300, Number(val) || 0));
        setMarks(num);
      };

      const diffShiftNames = [meta.easy, meta.moderate, meta.difficult];

      const handleSave = () => {
        if (onSaveEstimate) {
          onSaveEstimate({
            exam: 'JEE Main 2026',
            marks: marks,
            outOf: 300,
            difficulty: diffShiftNames[diffIdx],
            resultType: 'percentile',
            resultValue: percentileResult.text,
            airText: airResult.display,
            qualifiesAdv: qualifiesStatus.qualifies,
            date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
          });
          setSaveSuccess(true);
          setTimeout(() => setSaveSuccess(false), 3000);
        } else if (onOpenAuth) {
          onOpenAuth();
        }
      };

      return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="p-1.5 rounded-xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400">
                  <Icon name="award" className="w-5 h-5" />
                </span>
                <h3 className="text-base sm:text-lg font-black text-navy-900 dark:text-white">
                  {lang === 'hi' ? 'जेईई मेन 2026 मार्क्स बनाम पर्सेंटाइल व रैंक प्रिडिक्टर' : 'JEE Main 2026 Marks vs Percentile & AIR Predictor'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800 inline-flex items-center gap-1">
                  <Icon name="sparkles" className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>{lang === 'hi' ? 'अनुमानित आंकलन (Estimate)' : 'Estimate'}</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === 'hi'
                  ? `स्रोत: ${meta.source} | पूर्णांक: ${meta.outOf} अंक`
                  : `Source: ${meta.source} | Max Marks: ${meta.outOf}`}
              </p>
            </div>

            <a
              href="https://jeemain.nta.nic.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-navy-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              <span>jeemain.nta.nic.in</span>
              <Icon name="externalLink" className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block">
                1. {lang === 'hi' ? 'प्रश्नपत्र कठिनाई स्तर (Difficulty Level):' : 'Paper Difficulty Level:'}
              </label>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 0, labelEn: 'Easy', labelHi: 'सरल' },
                  { id: 1, labelEn: 'Moderate', labelHi: 'मध्यम' },
                  { id: 2, labelEn: 'Difficult', labelHi: 'कठिन' }
                ].map(d => {
                  const isSelected = diffIdx === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDiffIdx(d.id)}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-between gap-1 ${
                        isSelected
                          ? 'bg-white dark:bg-slate-900 border-navy-400 dark:border-slate-500 shadow-sm ring-2 ring-saffron-500/40'
                          : 'bg-white/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className={`font-extrabold text-xs ${isSelected ? 'text-navy-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                        {lang === 'hi' ? d.labelHi : d.labelEn}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        {diffShiftNames[d.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'hi'
                  ? `वास्तविक शिफ्ट पर आधारित: ${diffShiftNames[diffIdx]} (कठिन शिफ्ट में कम अंकों पर भी बेहतर पर्सेंटाइल मिलता है)।`
                  : `Calibrated with real NTA shift: ${diffShiftNames[diffIdx]} (tougher shifts require fewer marks for top percentiles).`}
              </p>
            </div>

            <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  <label className="uppercase tracking-wider">
                    2. {lang === 'hi' ? 'अपेक्षित कुल अंक (Marks out of 300):' : 'Expected Total Marks (out of 300):'}
                  </label>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {lang === 'hi' ? 'सीमा: 0 से 300' : 'Range: 0 - 300'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="300"
                    step="1"
                    value={marks}
                    onChange={(e) => handleMarksChange(e.target.value)}
                    className="flex-1 accent-saffron-500 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
                  />

                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      min="0"
                      max="300"
                      value={marks}
                      onChange={(e) => handleMarksChange(e.target.value)}
                      className="w-20 px-3 py-1.5 rounded-xl text-center font-black text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-navy-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-saffron-500"
                    />
                    <span className="text-xs font-bold text-slate-400">/300</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-2 flex-wrap">
                <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">
                  {lang === 'hi' ? 'त्वरित चयन:' : 'Quick Select:'}
                </span>
                {[80, 115, 140, 168, 200, 240].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleMarksChange(val)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-colors ${
                      marks === val
                        ? 'bg-saffron-500 text-white border-saffron-600'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-saffron-400'
                    }`}
                  >
                    {val}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-navy-900 to-slate-900 text-white shadow-sm border border-navy-800 space-y-1.5 relative overflow-hidden">
              <span className="text-[11px] font-bold text-saffron-400 uppercase tracking-wider block">
                {lang === 'hi' ? 'अनुमानित पर्सेंटाइल' : 'Predicted NTA Percentile'}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {lang === 'hi' ? percentileResult.textHi : percentileResult.text}
              </div>
              <p className="text-[11px] text-slate-300">
                {percentileResult.status === 'in_range'
                  ? (lang === 'hi' ? `शिफ्ट आधार: ${percentileResult.minMarks}m (90%ile) से ${percentileResult.maxMarks}m (99%ile)` : `Range: ${percentileResult.minMarks}m (90%ile) to ${percentileResult.maxMarks}m (99%ile)`)
                  : percentileResult.status === 'above'
                    ? (lang === 'hi' ? `99 पर्सेंटाइल हेतु ${percentileResult.maxMarks} अंक पर्याप्त हैं।` : `Above 99th percentile threshold (${percentileResult.maxMarks} marks).`)
                    : (lang === 'hi' ? `इस शिफ्ट में 90 पर्सेंटाइल हेतु न्यूनतम ${percentileResult.minMarks} अंक आवश्यक हैं।` : `Minimum ${percentileResult.minMarks} marks needed for 90%ile in this shift.`)}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/80 to-slate-900 text-white shadow-sm border border-indigo-900/60 space-y-1.5 relative overflow-hidden">
              <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider block">
                {lang === 'hi' ? 'अपेक्षित ऑल इंडिया रैंक (AIR)' : 'Expected All India Rank (AIR)'}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {airResult.display}
              </div>
              <p className="text-[11px] text-indigo-200">
                {lang === 'hi' ? 'अनुमानित, सामान्य श्रेणी (approx., General category)' : 'approx., General category'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-900 text-white shadow-sm border border-emerald-900/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                  {lang === 'hi' ? 'जेईई एडवांस्ड अर्हता' : 'JEE Advanced Qualifying?'}
                </span>
                <span className="text-[10px] font-bold bg-white/10 px-2 py-0.5 rounded-full text-emerald-300">
                  {category}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${qualifiesStatus.qualifies === true ? 'bg-emerald-400' : qualifiesStatus.qualifies === false ? 'bg-red-400' : 'bg-amber-400'}`} />
                <span className="font-extrabold text-sm sm:text-base text-white">
                  {qualifiesStatus.text}
                </span>
              </div>

              <div className="text-[11px] text-slate-300 pt-1 border-t border-white/10 flex items-center justify-between">
                <span>{category} Cutoff (2026):</span>
                <strong className="text-emerald-300 font-mono">{activeCutoff.y2026.toFixed(4)}%</strong>
              </div>
            </div>
          </div>

          {/* SAVE THIS ESTIMATE ACTION BAR */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-saffron-500/10 text-saffron-600 dark:text-saffron-400">
                <Icon name="bookmark" className="w-4 h-4" />
              </span>
              <div>
                <span className="font-bold text-xs text-navy-900 dark:text-white block">
                  {lang === 'hi' ? 'क्या आप इस स्कोर अनुमान को अपनी प्रोफ़ाइल में सहेजना चाहते हैं?' : 'Save this predicted score estimate to your profile?'}
                </span>
                <span className="text-[11px] text-slate-400">
                  {lang === 'hi' ? 'यह आपके डैशबोर्ड पर त्वरित संदर्भ हेतु सुरक्षित रहेगा।' : 'Stores result in your student profile and displays it on your dashboard.'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-sm shrink-0 cursor-pointer ${
                saveSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-saffron-500 hover:bg-saffron-600 text-white'
              }`}
            >
              <Icon name={saveSuccess ? "checkCircle" : "bookmark"} className="w-3.5 h-3.5" />
              <span>
                {saveSuccess
                  ? (lang === 'hi' ? '✓ डैशबोर्ड पर सहेजा गया' : '✓ Saved to Dashboard!')
                  : onSaveEstimate
                    ? (lang === 'hi' ? 'यह अनुमान सहेजें' : 'Save this estimate')
                    : (lang === 'hi' ? 'सहेजने हेतु लॉग इन करें' : 'Sign in to save')}
              </span>
            </button>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                4. {lang === 'hi' ? 'श्रेणी अनुसार आधिकारिक कटऑफ तुलना (2026 बनाम 2025):' : 'Official Category-Wise Qualifying Cutoff (2026 vs 2025):'}
              </span>
              <span className="text-[11px] text-slate-400">
                {lang === 'hi' ? 'अपनी श्रेणी चुनें:' : 'Select your category:'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {JEE_QUALIFYING_CUTOFF.map(c => {
                const isSelected = category === c.cat;
                return (
                  <button
                    key={c.cat}
                    type="button"
                    onClick={() => setCategory(c.cat)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-navy-900 text-white dark:bg-white dark:text-navy-900 border-navy-900 dark:border-white shadow-sm ring-2 ring-saffron-500/30'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-extrabold text-xs">{c.cat}</div>
                    <div className="text-[11px] mt-1 space-y-0.5 font-mono">
                      <div className="flex justify-between">
                        <span className="opacity-70 text-[10px]">2026:</span>
                        <span className="font-bold">{c.y2026.toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-70 text-[10px]">2025:</span>
                        <span className="opacity-80">{c.y2025.toFixed(2)}%</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <JeeMarksPercentileChart
            diffIdx={diffIdx}
            marks={marks}
            percentileResult={percentileResult}
            lang={lang}
          />

          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 text-xs leading-relaxed flex items-start gap-2">
            <Icon name="alertTriangle" className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p>
              <strong>{lang === 'hi' ? 'अस्वीकरण:' : 'Disclaimer:'}</strong>{' '}
              {lang === 'hi'
                ? 'पिछले आंकड़ों पर आधारित। भविष्य के प्रश्नपत्र और अभ्यर्थी समूह भिन्न होते हैं, इसलिए वास्तविक परिणाम भिन्न हो सकते हैं। इसे एक अनुमान के रूप में लें, गारंटी नहीं।'
                : 'Based on past data. Future papers and candidate pools differ, so actual results may vary. Treat as an estimate, not a guarantee.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-navy-50/60 dark:bg-navy-950/40 border border-navy-100 dark:border-navy-900 space-y-3">
            <div className="flex items-center gap-2">
              <Icon name="fileText" className="w-4 h-4 text-saffron-500" />
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-navy-900 dark:text-white">
                {lang === 'hi' ? 'जेईई मेन 2026 परीक्षा संरचना एवं आधिकारिक आंकड़े:' : 'JEE Main 2026 Examination Scheme & Official Scale:'}
              </h4>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block">{lang === 'hi' ? 'प्रश्न व अंक' : 'Questions & Marks'}</span>
                <span className="font-extrabold text-navy-900 dark:text-white">75 Qs · 300 Marks</span>
                <span className="text-[10px] text-slate-500 block">25 PCM each</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block">{lang === 'hi' ? 'अंकन योजना' : 'Marking Scheme'}</span>
                <span className="font-extrabold text-navy-900 dark:text-white">+4 Correct / -1 Wrong</span>
                <span className="text-[10px] text-slate-500 block">Incl. numerical-type</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block">{lang === 'hi' ? 'सत्र नीति' : 'Sessions Policy'}</span>
                <span className="font-extrabold text-navy-900 dark:text-white">Two Sessions</span>
                <span className="text-[10px] text-slate-500 block">Better percentile counted</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block">{lang === 'hi' ? 'कुल अभ्यर्थी व अर्हक' : 'Candidates & Qualifiers'}</span>
                <span className="font-extrabold text-emerald-700 dark:text-emerald-400">~15.5 Lakh Candidates</span>
                <span className="text-[10px] text-slate-500 block">2,50,182 qualified for Adv.</span>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-xs text-slate-500 flex-wrap gap-2">
              <span>{lang === 'hi' ? 'आधिकारिक पोर्टल:' : 'Official Examination Portal:'}</span>
              <a
                href="https://jeemain.nta.nic.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-saffron-600 dark:text-saffron-400 hover:underline inline-flex items-center gap-1"
              >
                <span>jeemain.nta.nic.in</span>
                <Icon name="externalLink" className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // NEET UG PREDICTOR VIEW COMPONENT
    // =========================================================================
    export function NeetUgPredictor({ lang, onSaveEstimate, onOpenAuth }) {
      const meta = NEET_MARKS_TO_RANK.meta;
      const [diffIdx, setDiffIdx] = useState(1); // 0: Easy, 1: Moderate (default), 2: Difficult
      const [marks, setMarks] = useState(580);
      const [saveSuccess, setSaveSuccess] = useState(false);

      // Handle Marks Change (bounded 0 to 720)
      const handleMarksChange = (val) => {
        const num = Math.max(0, Math.min(720, Number(val) || 0));
        setMarks(num);
      };

      // Predict rank using log-interpolation
      const rankResult = useMemo(() => {
        return predictNeetRank(Number(marks) || 0, diffIdx);
      }, [marks, diffIdx]);

      // What this means plain language interpretation
      const meaningResult = useMemo(() => {
        return getNeetRankMeaning(rankResult.rank, lang);
      }, [rankResult, lang]);

      const diffShiftNames = [meta.easy, meta.moderate, meta.difficult];

      const handleSave = () => {
        if (onSaveEstimate) {
          onSaveEstimate({
            exam: 'NEET UG 2026',
            marks: marks,
            outOf: 720,
            difficulty: diffShiftNames[diffIdx],
            resultType: 'rank',
            resultValue: rankResult.status === 'in_range' ? rankResult.rangeText : rankResult.text,
            meaningZone: meaningResult?.badgeEn || 'NEET Score Estimate',
            date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
          });
          setSaveSuccess(true);
          setTimeout(() => setSaveSuccess(false), 3000);
        } else if (onOpenAuth) {
          onOpenAuth();
        }
      };

      return (
        <div className="space-y-6">
          {/* HEADER WITH ESTIMATE BADGE & SOURCE */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Icon name="checkCircle" className="w-5 h-5" />
                </span>
                <h3 className="text-base sm:text-lg font-black text-navy-900 dark:text-white">
                  {lang === 'hi' ? 'नीट यूजी 2026 मार्क्स बनाम ऑल इंडिया रैंक प्रिडिक्टर' : 'NEET UG 2026 Marks vs All India Rank Predictor'}
                </h3>
                {/* Visible Estimate Badge */}
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800 inline-flex items-center gap-1">
                  <Icon name="sparkles" className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>{lang === 'hi' ? 'अनुमानित आंकलन (Estimate)' : 'Estimate'}</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === 'hi'
                  ? `स्रोत: ${meta.source} | पूर्णांक: ${meta.outOf} अंक`
                  : `Source: ${meta.source} | Max Marks: ${meta.outOf}`}
              </p>
            </div>

            <a
              href="https://neet.nta.nic.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-navy-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              <span>neet.nta.nic.in</span>
              <Icon name="externalLink" className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* INPUT CONTROLS: DIFFICULTY TOGGLE & MARKS SLIDER */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* 1. DIFFICULTY TOGGLE */}
            <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block">
                1. {lang === 'hi' ? 'प्रश्नपत्र कठिनाई स्तर (Difficulty Level):' : 'Paper Difficulty Level:'}
              </label>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 0, labelEn: 'Easy', labelHi: 'सरल', tag: null },
                  { id: 1, labelEn: 'Moderate', labelHi: 'मध्यम', tag: 'Estimated' },
                  { id: 2, labelEn: 'Difficult', labelHi: 'कठिन', tag: null }
                ].map(d => {
                  const isSelected = diffIdx === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDiffIdx(d.id)}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-between gap-1.5 relative ${
                        isSelected
                          ? 'bg-white dark:bg-slate-900 border-navy-400 dark:border-slate-500 shadow-sm ring-2 ring-emerald-500/40'
                          : 'bg-white/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-1 justify-center flex-wrap">
                        <span className={`font-extrabold text-xs ${isSelected ? 'text-navy-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                          {lang === 'hi' ? d.labelHi : d.labelEn}
                        </span>
                        {/* Moderate Column MUST carry an "Estimated" tag */}
                        {d.tag && (
                          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                            {lang === 'hi' ? 'अनुमानित' : 'Estimated'}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        {diffShiftNames[d.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'hi'
                  ? `वास्तविक डेटा आधार: ${diffShiftNames[diffIdx]} (कठिन प्रश्नपत्र में समान रैंक के लिए कम अंक आवश्यक होते हैं)।`
                  : `Historical calibration: ${diffShiftNames[diffIdx]} (tougher exams award higher ranks at lower scores).`}
              </p>
            </div>

            {/* 2. MARKS INPUT (SLIDER 0-720 + NUMBER BOX) */}
            <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  <label className="uppercase tracking-wider">
                    2. {lang === 'hi' ? 'नीट यूजी कुल अंक (Marks out of 720):' : 'Expected NEET Marks (out of 720):'}
                  </label>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {lang === 'hi' ? 'मान्य सीमा: 100 - 700' : 'Table Range: 100 - 700'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="720"
                    step="1"
                    value={marks}
                    onChange={(e) => handleMarksChange(e.target.value)}
                    className="flex-1 accent-emerald-500 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
                  />

                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      min="0"
                      max="720"
                      value={marks}
                      onChange={(e) => handleMarksChange(e.target.value)}
                      className="w-20 px-3 py-1.5 rounded-xl text-center font-black text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-navy-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-xs font-bold text-slate-400">/720</span>
                  </div>
                </div>
              </div>

              {/* Quick Jump Buttons */}
              <div className="flex items-center gap-1.5 pt-2 flex-wrap">
                <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">
                  {lang === 'hi' ? 'त्वरित चयन:' : 'Quick Select:'}
                </span>
                {[350, 480, 540, 580, 620, 660].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleMarksChange(val)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-colors ${
                      marks === val
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {val}m
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* PREDICTION RESULTS SUMMARY CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Result Card 1: Approx Rank Range (+/- 10%) */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-navy-900 to-slate-900 text-white shadow-sm border border-navy-800 space-y-1.5 relative overflow-hidden">
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                {lang === 'hi' ? 'अनुमानित ऑल इंडिया रैंक दायरा (±10%)' : 'Estimated All India Rank Range (±10%)'}
              </span>

              <div className="text-2xl sm:text-3xl font-black text-white">
                {rankResult.status === 'in_range'
                  ? (lang === 'hi' ? rankResult.rangeTextHi : rankResult.rangeText)
                  : rankResult.status === 'null'
                    ? (lang === 'hi' ? rankResult.textHi : rankResult.text)
                    : (lang === 'hi' ? rankResult.textHi : rankResult.text)}
              </div>

              <p className="text-[11px] text-slate-300">
                {rankResult.status === 'in_range'
                  ? (lang === 'hi' ? `मध्यबिंदु रैंक: ~${rankResult.rank.toLocaleString('en-IN')} (रैंकों के बीच लॉग-इंटरपोलेशन गणना)` : `Interpolated midpoint rank: ~${rankResult.rank.toLocaleString('en-IN')} (log-interpolated on rank)`)
                  : rankResult.status === 'null'
                    ? (lang === 'hi' ? 'इस प्रश्नपत्र में उच्चतम अंक सीमा भिन्न थी।' : 'Highest scored marks were lower in that respective paper.')
                    : (lang === 'hi' ? 'नीट प्रिडिक्टर तालिका 100 से 700 अंकों के प्रामाणिक आंकड़ों पर आधारित है।' : 'NEET calibration table covers the verified 100 to 700 marks range.')}
              </p>
            </div>

            {/* Result Card 2: National MBBS Seat Pool Context */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/70 to-slate-900 text-white shadow-sm border border-emerald-900/60 space-y-1.5 relative overflow-hidden">
              <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider block">
                {lang === 'hi' ? 'राष्ट्रीय सीट परिप्रेक्ष्य (MBBS Context)' : 'National MBBS Seat Pool Context'}
              </span>

              <div className="text-2xl sm:text-3xl font-black text-white">
                ~1,39,439 <span className="text-sm font-normal text-emerald-200">MBBS Seats</span>
              </div>

              <p className="text-[11px] text-emerald-100/80">
                {lang === 'hi'
                  ? 'अखिल भारतीय स्तर पर लगभग 55k-60k सरकारी MBBS सीटें तथा शेष निजी/डीम्ड मेडिकल कॉलेजों में उपलब्ध हैं।'
                  : 'Approx. 55k-60k seats in Government Medical Colleges, with remaining in Private & Deemed medical institutions.'}
              </p>
            </div>

          </div>

          {/* SAVE THIS ESTIMATE ACTION BAR (NEET UG) */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Icon name="bookmark" className="w-4 h-4" />
              </span>
              <div>
                <span className="font-bold text-xs text-navy-900 dark:text-white block">
                  {lang === 'hi' ? 'क्या आप इस नीट रैंक अनुमान को अपनी प्रोफ़ाइल में सहेजना चाहते हैं?' : 'Save this predicted NEET rank estimate to your profile?'}
                </span>
                <span className="text-[11px] text-slate-400">
                  {lang === 'hi' ? 'यह आपके डैशबोर्ड पर त्वरित संदर्भ हेतु सुरक्षित रहेगा।' : 'Stores result in your student profile and displays it on your dashboard.'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-sm shrink-0 cursor-pointer ${
                saveSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <Icon name={saveSuccess ? "checkCircle" : "bookmark"} className="w-3.5 h-3.5" />
              <span>
                {saveSuccess
                  ? (lang === 'hi' ? '✓ डैशबोर्ड पर सहेजा गया' : '✓ Saved to Dashboard!')
                  : onSaveEstimate
                    ? (lang === 'hi' ? 'यह अनुमान सहेजें' : 'Save this estimate')
                    : (lang === 'hi' ? 'सहेजने हेतु लॉग इन करें' : 'Sign in to save')}
              </span>
            </button>
          </div>

          {/* FEATURE 5: "WHAT THIS MEANS" BOX */}
          {meaningResult && rankResult.status === 'in_range' && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Icon name="fileText" className="w-4 h-4 text-emerald-500" />
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-navy-900 dark:text-white">
                    {lang === 'hi' ? 'इस रैंक दायरे का सामान्य अर्थ क्या है? (What this means):' : 'What this rank range typically means (General Guidance):'}
                  </h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  {lang === 'hi' ? meaningResult.badgeHi : meaningResult.badgeEn}
                </span>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {lang === 'hi' ? meaningResult.textHi : meaningResult.textEn}
              </p>

              <p className="text-[11px] text-slate-400 italic">
                {lang === 'hi'
                  ? '* यह केवल ऐतिहासिक सामान्य रुझान है, किसी विशिष्ट कॉलेज में प्रवेश की गारंटी नहीं। वास्तविक कटऑफ राज्य डोमिसाइल, श्रेणी कोटा एवं वार्षिक सीट वृद्धि पर निर्भर करते हैं।'
                  : '* This note reflects general historical admission patterns and is not a college cutoff guarantee. Actual counseling allotments depend on state domicile, category quotas, and annual seat additions.'}
              </p>
            </div>
          )}

          {/* FEATURE 4: LINE CHART OF MARKS VS RANK (LOG SCALE) */}
          <NeetMarksRankChart
            diffIdx={diffIdx}
            marks={marks}
            rankResult={rankResult}
            lang={lang}
          />

          {/* FEATURE 6: ESTIMATE BADGE & DISCLAIMER */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 text-xs leading-relaxed flex items-start gap-2">
            <Icon name="alertTriangle" className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p>
              <strong>{lang === 'hi' ? 'अस्वीकरण:' : 'Disclaimer:'}</strong>{' '}
              {lang === 'hi'
                ? 'पिछले वर्षों पर आधारित। प्रश्नपत्र की कठिनाई और अभ्यर्थियों की संख्या के अनुसार रैंक में बदलाव होता है। इसे एक अनुमान के रूप में लें।'
                : 'Based on past years. Ranks shift with paper difficulty and number of candidates. Treat as an estimate.'}
            </p>
          </div>

          {/* FEATURE 7: NEET INFO BLOCK */}
          <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 space-y-3">
            <div className="flex items-center gap-2">
              <Icon name="checkCircle" className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-navy-900 dark:text-white">
                {lang === 'hi' ? 'नीट यूजी परीक्षा संरचना एवं महत्वपूर्ण आंकड़े:' : 'NEET UG Examination Scheme & National Data:'}
              </h4>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block">{lang === 'hi' ? 'कुल पूर्णांक' : 'Total Marks'}</span>
                <span className="font-extrabold text-navy-900 dark:text-white">720 Marks</span>
                <span className="text-[10px] text-slate-500 block">180 Questions (Bio, Chem, Phy)</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block">{lang === 'hi' ? 'टाई-ब्रेकर वरीयता' : 'Tie-Breaker Rule'}</span>
                <span className="font-extrabold text-navy-900 dark:text-white">Bio → Chem → Phy</span>
                <span className="text-[10px] text-slate-500 block">Then fewer wrong answers</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block">{lang === 'hi' ? 'अर्हक अभ्यर्थी' : 'Qualified in 2026'}</span>
                <span className="font-extrabold text-emerald-700 dark:text-emerald-400">11,21,185 Candidates</span>
                <span className="text-[10px] text-slate-500 block">Nationally qualified</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block">{lang === 'hi' ? 'राष्ट्रीय MBBS सीटें' : 'Total MBBS Seats'}</span>
                <span className="font-extrabold text-navy-900 dark:text-white">~1,39,439 Seats</span>
                <span className="text-[10px] text-slate-500 block">Across 700+ medical colleges</span>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-xs text-slate-500 flex-wrap gap-2">
              <span>{lang === 'hi' ? 'आधिकारिक परीक्षा पोर्टल:' : 'Official Examination Portal:'}</span>
              <a
                href="https://neet.nta.nic.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>neet.nta.nic.in</span>
                <Icon name="externalLink" className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      );
    }

    // =========================================================================
    // UNIFIED EXAMS PREDICTOR SECTION (SWITCHABLE JEE MAIN & NEET UG)
    // =========================================================================
    export function ExamsPredictorSection({
      lang,
      currentUser,
      userCategory = 'General',
      defaultExam,
      onSaveEstimate,
      onOpenAuth
    }) {
      const userStream = (currentUser?.stream || '').toLowerCase();
      // If PCM -> JEE first. If PCB -> NEET first. Otherwise equal.
      const resolvedDefault = defaultExam || (userStream.includes('pcb') ? 'neet' : 'jee');
      const [activeExam, setActiveExam] = useState(resolvedDefault);

      useEffect(() => {
        if (userStream.includes('pcb')) {
          setActiveExam('neet');
        } else if (userStream.includes('pcm')) {
          setActiveExam('jee');
        }
      }, [userStream]);

      return (
        <div className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
          {/* Top Switcher Tabs: JEE Main Predictor vs NEET UG Predictor */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
            <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setActiveExam('jee')}
                className={`flex-1 sm:flex-none py-2.5 px-5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  activeExam === 'jee'
                    ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon name="award" className="w-4 h-4 text-saffron-500" />
                <span>JEE Main 2026</span>
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-saffron-100 text-saffron-800 dark:bg-saffron-950 dark:text-saffron-300">
                  Engineering {userStream.includes('pcm') ? '· PCM' : ''}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveExam('neet')}
                className={`flex-1 sm:flex-none py-2.5 px-5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  activeExam === 'neet'
                    ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon name="checkCircle" className="w-4 h-4 text-emerald-500" />
                <span>NEET UG 2026</span>
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  MBBS {userStream.includes('pcb') ? '· PCB' : ''}
                </span>
              </button>
            </div>

            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? 'आधिकारिक NTA परीक्षा सांख्यिकी' : 'Official NTA Results Calibration'}
            </div>
          </div>

          {/* Render Selected Predictor */}
          {activeExam === 'jee' ? (
            <JeeMainPredictor
              lang={lang}
              userCategory={userCategory}
              onSaveEstimate={onSaveEstimate}
              onOpenAuth={onOpenAuth}
            />
          ) : (
            <NeetUgPredictor
              lang={lang}
              onSaveEstimate={onSaveEstimate}
              onOpenAuth={onOpenAuth}
            />
          )}

          {/* DATA SOURCES AND LAST UPDATED FOOTER UNDER BOTH PREDICTORS */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="flex items-start gap-2">
              <Icon name="info" className="w-4 h-4 text-saffron-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-navy-900 dark:text-white mr-1">
                  {lang === 'hi' ? 'डेटा स्रोत एवं अद्यतन विवरण:' : 'Data sources and last updated:'}
                </strong>
                <span>
                  {lang === 'hi'
                    ? 'JEE Main 2026: NTA results, shift-wise analysis. NEET UG: Re-NEET 2026 and NEET 2025, NTA results via Careers360. Compiled estimates, not official NTA tables.'
                    : 'JEE Main 2026: NTA results, shift-wise analysis. NEET UG: Re-NEET 2026 and NEET 2025, NTA results via Careers360. Compiled estimates, not official NTA tables.'}
                </span>
              </p>
            </div>
            <span className="text-[10px] text-slate-400 shrink-0 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full font-mono">
              {lang === 'hi' ? 'अद्यतन 2026' : 'Updated 2026'}
            </span>
          </div>
        </div>
      );
    }


    // Why Avsar Section (Cited external research + live stats computed from EMBEDDED_OPPORTUNITIES)
