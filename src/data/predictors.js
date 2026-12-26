    export const JEE_MARKS_FOR_PERCENTILE = {
      meta: {
        year: 2026,
        outOf: 300,
        source: "NTA JEE Main 2026 results, shift-wise analysis (Competishun)",
        easy: "24 Jan Shift 2", moderate: "21 Jan Shift 1", difficult: "22 Jan Shift 2",
        disclaimer: "Based on past data. Future papers and candidate pools differ, so actual results may vary."
      },
      // percentile: [easy, moderate, difficult] = marks needed
      rows: {
        99:   [200, 168, 153],
        98.5: [188, 156, 140],
        98:   [178, 147, 131],
        97:   [164, 134, 118],
        96:   [152, 123, 108],
        95:   [142, 115,  99],
        94:   [133, 106,  92],
        93:   [125,  99,  85],
        92:   [119,  93,  79],
        91:   [113,  87,  74],
        90:   [108,  82,  70]
      }
    };

    export const JEE_PERCENTILE_TO_AIR = [
      { pct: 99.9,  air: 1550 },
      { pct: 99.5,  air: 7750 },
      { pct: 99,    air: 15500 },
      { pct: 98,    air: 31000 },
      { pct: 95,    air: 77500 },
      { pct: 93.41, air: 101000 },
      { pct: 90,    air: 155000 }
    ];

    export const JEE_QUALIFYING_CUTOFF = [
      { cat: "General/UR", y2026: 93.4123549, y2025: 93.1023262 },
      { cat: "GEN-EWS",    y2026: 82.4164528, y2025: 80.3830119 },
      { cat: "OBC-NCL",    y2026: 80.9232583, y2025: 79.4313582 },
      { cat: "SC",         y2026: 63.9172792, y2025: 61.1526933 },
      { cat: "ST",         y2026: 52.0174712, y2025: 47.9099298 }
    ];

    // 2. NEET UG DATA CONSTANTS (READ-ONLY)
    export const NEET_MARKS_TO_RANK = {
      meta: {
        outOf: 720,
        easy: "Re-NEET 2026 (21 June)",
        moderate: "Estimated midpoint of the two papers",
        difficult: "NEET UG 2025",
        source: "NTA results via Careers360",
        disclaimer: "Based on past years. Ranks shift with paper difficulty and number of candidates. Treat as an estimate."
      },
      // marks: [easy, moderate, difficult]; null = score not reached in that paper
      rows: {
        700: [19, null, null],
        680: [270, 36, 5],
        660: [880, 170, 34],
        640: [2200, 540, 130],
        620: [5000, 1500, 460],
        600: [10000, 3800, 1400],
        580: [18000, 8000, 3600],
        560: [30000, 16000, 8800],
        540: [45000, 28000, 18000],
        520: [64000, 46000, 32000],
        500: [90000, 70000, 54000],
        480: [118000, 95000, 77000],
        450: [167000, 140000, 118000],
        400: [270000, 236000, 207000],
        350: [414000, 367000, 325000],
        300: [594000, 512000, 442000],
        250: [810000, 697000, 600000],
        200: [1061000, 921000, 800000],
        150: [1348000, 1198000, 1064000],
        100: [1661000, 1542000, 1431000]
      }
    };

    // =========================================================================
    // JEE PREDICTION MATH & INTERPOLATION HELPERS
    // =========================================================================
    export function predictJeePercentile(marks, diffIdx) {
      const pcts = [90, 91, 92, 93, 94, 95, 96, 97, 98, 98.5, 99];
      const lowest = JEE_MARKS_FOR_PERCENTILE.rows[90][diffIdx];
      const highest = JEE_MARKS_FOR_PERCENTILE.rows[99][diffIdx];

      if (marks < lowest) {
        return {
          status: 'below',
          text: 'Below 90 percentile range',
          textHi: '90 पर्सेंटाइल सीमा से कम',
          pct: null,
          minMarks: lowest,
          maxMarks: highest
        };
      }

      if (marks > highest) {
        return {
          status: 'above',
          text: '99+ percentile (above table range)',
          textHi: '99+ पर्सेंटाइल (तालिका सीमा से अधिक)',
          pct: 99.01,
          minMarks: lowest,
          maxMarks: highest
        };
      }

      for (let i = 0; i < pcts.length - 1; i++) {
        const p1 = pcts[i];
        const p2 = pcts[i + 1];
        const m1 = JEE_MARKS_FOR_PERCENTILE.rows[p1][diffIdx];
        const m2 = JEE_MARKS_FOR_PERCENTILE.rows[p2][diffIdx];

        if (marks >= m1 && marks <= m2) {
          if (m1 === m2) {
            return {
              status: 'in_range',
              text: p1.toFixed(2) + '%',
              textHi: p1.toFixed(2) + '%',
              pct: p1,
              minMarks: lowest,
              maxMarks: highest
            };
          }
          const frac = (marks - m1) / (m2 - m1);
          const interpolated = p1 + frac * (p2 - p1);
          return {
            status: 'in_range',
            text: interpolated.toFixed(2) + '%',
            textHi: interpolated.toFixed(2) + '%',
            pct: interpolated,
            minMarks: lowest,
            maxMarks: highest
          };
        }
      }

      return {
        status: 'in_range',
        text: '99.00%',
        textHi: '99.00%',
        pct: 99,
        minMarks: lowest,
        maxMarks: highest
      };
    }

    export function predictJeeAir(pct, status) {
      if (status === 'below' || pct === null) {
        return { air: 155000, display: '> 1,55,000' };
      }
      if (status === 'above') {
        return { air: 15500, display: '< 15,500' };
      }
      if (pct >= 99.9) {
        return { air: 1550, display: '< 1,550' };
      }
      if (pct < 90) {
        return { air: 155000, display: '> 1,55,000' };
      }

      for (let i = 0; i < JEE_PERCENTILE_TO_AIR.length - 1; i++) {
        const high = JEE_PERCENTILE_TO_AIR[i];
        const low = JEE_PERCENTILE_TO_AIR[i + 1];
        if (pct <= high.pct && pct >= low.pct) {
          const frac = (pct - low.pct) / (high.pct - low.pct);
          const interpolatedAir = Math.round(low.air - frac * (low.air - high.air));
          return {
            air: interpolatedAir,
            display: '~' + interpolatedAir.toLocaleString('en-IN')
          };
        }
      }

      return { air: 15500, display: '~15,500' };
    }

    // =========================================================================
    // NEET PREDICTION MATH & LOG INTERPOLATION HELPERS
    // =========================================================================
    export const NEET_MARKS_ORDERED = [100, 150, 200, 250, 300, 350, 400, 450, 480, 500, 520, 540, 560, 580, 600, 620, 640, 660, 680, 700];

    export function predictNeetRank(marks, diffIdx) {
      if (marks > 700 || marks < 100) {
        return {
          status: 'outside',
          text: 'outside table range',
          textHi: 'तालिका सीमा से बाहर (100-700)',
          rank: null
        };
      }

      // Check exact row
      if (NEET_MARKS_TO_RANK.rows[marks]) {
        const val = NEET_MARKS_TO_RANK.rows[marks][diffIdx];
        if (val === null) {
          return {
            status: 'null',
            text: 'This score was not reached in that paper',
            textHi: 'यह अंक उस प्रश्नपत्र में किसी भी अभ्यर्थी द्वारा प्राप्त नहीं हुआ',
            rank: null
          };
        }
        const low = Math.round(val * 0.90);
        const high = Math.round(val * 1.10);
        return {
          status: 'in_range',
          rank: val,
          rangeText: `about ${low.toLocaleString('en-IN')}-${high.toLocaleString('en-IN')}`,
          rangeTextHi: `लगभग ${low.toLocaleString('en-IN')}-${high.toLocaleString('en-IN')}`,
          low,
          high
        };
      }

      // Find bounding interval
      for (let i = 0; i < NEET_MARKS_ORDERED.length - 1; i++) {
        const mLow = NEET_MARKS_ORDERED[i];
        const mHigh = NEET_MARKS_ORDERED[i + 1];

        if (marks >= mLow && marks <= mHigh) {
          const rLow = NEET_MARKS_TO_RANK.rows[mLow][diffIdx];
          const rHigh = NEET_MARKS_TO_RANK.rows[mHigh][diffIdx];

          if (rLow === null || rHigh === null) {
            return {
              status: 'null',
              text: 'This score was not reached in that paper',
              textHi: 'यह अंक उस प्रश्नपत्र में किसी भी अभ्यर्थी द्वारा प्राप्त नहीं हुआ',
              rank: null
            };
          }

          // Fraction of marks from mLow to mHigh
          const t = (marks - mLow) / (mHigh - mLow);
          // Log interpolation on rank: rank drops as marks rise
          const logRLow = Math.log(rLow);
          const logRHigh = Math.log(rHigh);
          const logR = logRLow + t * (logRHigh - logRLow);
          const interpolatedRank = Math.round(Math.exp(logR));

          // +/- 10% range
          const low = Math.round(interpolatedRank * 0.90);
          const high = Math.round(interpolatedRank * 1.10);

          return {
            status: 'in_range',
            rank: interpolatedRank,
            rangeText: `about ${low.toLocaleString('en-IN')}-${high.toLocaleString('en-IN')}`,
            rangeTextHi: `लगभग ${low.toLocaleString('en-IN')}-${high.toLocaleString('en-IN')}`,
            low,
            high
          };
        }
      }

      return {
        status: 'outside',
        text: 'outside table range',
        textHi: 'तालिका सीमा से बाहर (100-700)',
        rank: null
      };
    }

    // Plain-language medical admission guidance based on estimated rank
    export function getNeetRankMeaning(rank, lang) {
      if (!rank) return null;
      if (rank <= 25000) {
        return {
          zone: 'gov_mbbs',
          badgeEn: 'All India & State Govt MBBS Range',
          badgeHi: 'अखिल भारतीय व राज्य सरकारी MBBS सीमा',
          color: 'emerald',
          textEn: 'Historically, ranks within the top ~25,000 have been in the most competitive tier for All-India Quota (15% AIQ) and State Quota Government Medical College MBBS seats (dependent on category reservation & state domicile).',
          textHi: 'ऐतिहासिक रूप से, शीर्ष ~25,000 रैंक अखिल भारतीय कोटा (AIQ 15%) एवं राज्य सरकारी मेडिकल कॉलेजों की MBBS सीटों हेतु सबसे प्रतिस्पर्धी दायरे में रही है (राज्य डोमिसाइल व आरक्षण पर निर्भर)।'
        };
      }
      if (rank <= 55000) {
        return {
          zone: 'state_gov_bds',
          badgeEn: 'State Govt MBBS / Govt BDS Range',
          badgeHi: 'राज्य सरकारी MBBS / सरकारी BDS सीमा',
          color: 'saffron',
          textEn: 'Historically aligned with State Quota Government MBBS in high-intake states, Government Dental (BDS) colleges, and premier semi-government / state university medical institutions.',
          textHi: 'विगत वर्षों में यह रैंक अधिक सीटों वाले राज्यों के स्टेट कोटा MBBS, सरकारी डेंटल (BDS) कॉलेजों और प्रमुख अर्ध-सरकारी/राज्य विश्वविद्यालयों से मेल खाती है।'
        };
      }
      if (rank <= 140000) {
        return {
          zone: 'pvt_mbbs_ayush',
          badgeEn: 'Govt BDS / Private MBBS / Govt AYUSH Range',
          badgeHi: 'सरकारी BDS / निजी MBBS / सरकारी आयुष सीमा',
          color: 'indigo',
          textEn: 'In past counseling trends, this range typically offers competitive opportunities for Private Medical Colleges (state merit quota), Government Dental (BDS), and Government AYUSH courses (BAMS / BHMS).',
          textHi: 'काउंसलिंग के पिछले रुझानों के अनुसार, यह रैंक निजी मेडिकल कॉलेजों (राज्य मेरिट कोटा), सरकारी डेंटल (BDS) और सरकारी आयुष पाठ्यक्रमों (BAMS/BHMS) के दायरे में आती है।'
        };
      }
      if (rank <= 400000) {
        return {
          zone: 'deemed_allied',
          badgeEn: 'Deemed Univ. MBBS / Private BDS / BAMS / BVSc',
          badgeHi: 'डीम्ड वि.वि. MBBS / निजी BDS / BAMS / पशु चिकित्सा',
          color: 'amber',
          textEn: 'Typically within range for Deemed University medical colleges, Private Dental (BDS), Private AYUSH (Ayurveda / Homeopathy), Veterinary Sciences (BVSc), and state private colleges.',
          textHi: 'डीम्ड विश्वविद्यालयों के मेडिकल कॉलेज, निजी डेंटल (BDS), निजी आयुष (आयुर्वेद/होम्योपैथी), पशु चिकित्सा (BVSc) और राज्य निजी संस्थानों हेतु उपयुक्त दायरा।'
        };
      }
      return {
        zone: 'allied_management',
        badgeEn: 'Allied Health Sciences / Institutional Quotas',
        badgeHi: 'संबद्ध स्वास्थ्य विज्ञान / संस्थागत कोटा',
        color: 'slate',
        textEn: 'Generally eligible for Allied Health Science degrees (B.Sc Nursing, BPT Physiotherapy, Medical Lab Technology, Pharmacy), Institutional/NRI quotas, or preparing for an improved repeat attempt.',
        textHi: 'संबद्ध स्वास्थ्य विज्ञान (B.Sc नर्सिंग, BPT फिजियोथेरेपी, मेडिकल लैब, फार्मेसी), संस्थागत कोटे की सीटों या पुनः बेहतर तैयारी करने का विकल्प।'
      };
    }

    // =========================================================================
    // LINE CHART COMPONENT: JEE MAIN MARKS VS PERCENTILE
    // =========================================================================
