    export const SCAM_CHECKER_SAMPLES = [
      {
        id: 'sample_high_risk',
        riskExpected: 'high',
        labelEn: '🔴 Sample 1: WhatsApp Scam Forward (₹50k Free Cash)',
        labelHi: '🔴 उदाहरण 1: व्हाट्सएप फ़र्ज़ी संदेश (₹50,000 छात्रवृत्ति)',
        text: 'PM KANYA VIDYA YOJANA 2026: All Indian girls of Class 10th and 12th will get ₹50,000 scholarship cash directly in bank account! 100% Guaranteed selection under PM special relief quota. Registration closing in 2 hours! Pay ₹499 verification token fee to register immediately: bit.ly/pm-scholarship-apply-2026. Send screenshot of payment and bank OTP to WhatsApp 98765-XXXXX. Forward to 5 groups to activate link!'
      },
      {
        id: 'sample_med_risk',
        riskExpected: 'medium',
        labelEn: '🟡 Sample 2: Suspicious SMS (Direct Job · .xyz Domain)',
        labelHi: '🟡 उदाहरण 2: संदिग्ध एसएमएस (बिना परीक्षा नौकरी · .xyz साइट)',
        text: 'URGENT: Direct recruitment in Indian Railway Board 2026 for 12,000 Clerk and Technician posts without exam! Minimum qualification 10th / 12th pass. Age 18-35. Apply before midnight today at http://railway-recruitment-portal.xyz. Hurry, limited vacancies remaining.'
      },
      {
        id: 'sample_low_risk',
        riskExpected: 'low',
        labelEn: '🟢 Sample 3: Authentic Gazette Public Notice (NTA JEE Main)',
        labelHi: '🟢 उदाहरण 3: प्रामाणिक सरकारी परिपत्र (NTA जेईई मेन)',
        text: 'NATIONAL TESTING AGENCY (NTA) - PUBLIC NOTICE dated 24 Oct 2026. Subject: Inviting Online Applications for Joint Entrance Examination (Main) - 2027 Session 1. Candidates who have passed or are appearing in Class 12 with Physics, Chemistry and Mathematics may apply online through official portal https://jeemain.nta.nic.in from 24 Oct 2026 to 22 Nov 2026 (up to 11:50 PM). Examination fees must be paid online only through SBI/Canara payment gateway on the official portal. No offline agent or commercial coaching is authorized.'
      }
    ];

    // Rule-based heuristic authenticity analyzer (Runs 100% client-side, zero APIs)
    export function analyzeNoticeAuthenticity(text, lang = 'en') {
      if (!text || !text.trim()) return null;

      const redFlags = [];
      let riskScore = 0;
      const lower = text.toLowerCase();

      // 1. Domain & URL Analysis
      const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?)/gi;
      const urlsFound = text.match(urlRegex) || [];
      
      const officialGovTLDs = ['.gov.in', '.nic.in', '.ac.in'];
      const officialKnownDomains = [
        'nta.nic.in', 'nta.ac.in', 'jeemain.nta.nic.in', 'neet.nta.nic.in',
        'scholarships.gov.in', 'cbse.gov.in', 'pminternship.mca.gov.in',
        'swayam.gov.in', 'skillindiadigital.gov.in', 'apprenticeshipindia.gov.in',
        'ncs.gov.in', 'digilocker.gov.in', 'pmvidyalaxmi.gov.in', 'cybercrime.gov.in'
      ];

      const suspiciousShorteners = ['bit.ly', 'tinyurl.com', 't.me', 'wa.me', 'goo.gl', 'ow.ly', 'is.gd', 'rb.gy'];
      const scamTLDs = ['.xyz', '.top', '.online', '.club', '.site', '.fun', '.live', '.shop', '.tk', '.ml', '.ga', '.cf', '.gq', '.cc', '.vip', '.click', '.buzz', '.space', '.work'];

      let hasOfficialDomain = false;
      const extractedUrls = [];

      for (const rawUrl of urlsFound) {
        const clean = rawUrl.replace(/^[(\[{<"']+|[)\]}>"',.]+$/g, '');
        let host = '';
        try {
          const parsed = new URL(clean.startsWith('http') ? clean : 'http://' + clean);
          host = parsed.hostname.toLowerCase();
        } catch (e) {
          host = clean.toLowerCase().split('/')[0];
        }
        extractedUrls.push({ url: clean, host });

        if (officialKnownDomains.some(d => host === d || host.endsWith('.' + d)) || officialGovTLDs.some(tld => host.endsWith(tld))) {
          hasOfficialDomain = true;
        }

        if (suspiciousShorteners.some(s => host.includes(s))) {
          redFlags.push({
            id: 'shortened_link',
            severity: 'critical',
            titleEn: 'Suspicious Shortened Link Detected',
            titleHi: 'संदिग्ध छोटा (Shortened) लिंक पाया गया',
            descEn: `Shortened link (${host}) hides destination. Authentic government portals never mask URLs with bit.ly, tinyurl or WhatsApp redirects.`,
            descHi: `छोटा लिंक (${host}) असली वेबसाइट को छिपाता है। आधिकारिक सरकारी विभाग कभी भी bit.ly या tinyurl का उपयोग नहीं करते।`,
            snippet: clean
          });
          riskScore += 35;
        } else if (scamTLDs.some(tld => host.endsWith(tld))) {
          redFlags.push({
            id: 'suspicious_tld',
            severity: 'high',
            titleEn: 'Unofficial Commercial Domain (.xyz / .top / .site)',
            titleHi: 'गैर-सरकारी संदेहास्पद डोमेन (.xyz / .top / .site)',
            descEn: `Domain "${host}" is an untrusted commercial TLD. Genuine Indian statutory portals strictly end in .gov.in, .nic.in, or .ac.in.`,
            descHi: `डोमेन "${host}" अनधिकृत व संदेहास्पद है। भारत सरकार के सभी पोर्टल अनिवार्य रूप से .gov.in या .nic.in पर समाप्त होते हैं।`,
            snippet: host
          });
          riskScore += 30;
        } else if (!hasOfficialDomain && host && !host.endsWith('.gov.in') && !host.endsWith('.nic.in') && !host.endsWith('.ac.in')) {
          redFlags.push({
            id: 'non_gov_link',
            severity: 'medium',
            titleEn: 'Non-Government Website Link',
            titleHi: 'गैर-सरकारी वेबसाइट लिंक',
            descEn: `The link "${host}" does not belong to an official government or university domain.`,
            descHi: `लिंक "${host}" किसी मान्यता प्राप्त सरकारी या विश्वविद्यालय डोमेन का नहीं है।`,
            snippet: host
          });
          riskScore += 20;
        }
      }

      // 2. Money / Fees for Guaranteed Schemes Check
      const feeRegex = /(fee|fees|money|charges|token|token fee|registration fee|amount|rs\.?|inr|₹|payment|pay\s+\d+|deposit|transfer)\s*[:=]?\s*(?:₹|rs\.?|inr)?\s*(\d{2,6})/i;
      const guaranteeRegex = /(guarantee|guaranteed|100%|sure shot|pakka|pakki|seedha selection|direct recruitment without exam|no exam direct|fixed placement|unconditional)/i;

      const hasFee = feeRegex.test(lower) || /pay\s+(?:₹|rs)/i.test(lower);
      const hasGuarantee = guaranteeRegex.test(lower);

      if (hasFee && hasGuarantee) {
        redFlags.push({
          id: 'fee_for_guarantee',
          severity: 'critical',
          titleEn: 'Money Demanded for "Guaranteed" Scholarship or Job',
          titleHi: 'गारंटीशुदा छात्रवृत्ति / नौकरी के नाम पर शुल्क की मांग',
          descEn: 'Major Fraud Indicator: Government scholarships and DBT grants never charge private registration fees or guarantee selection for money.',
          descHi: 'गंभीर धोखाधड़ी का संकेत: सरकारी छात्रवृत्तियां और प्रत्यक्ष लाभ (DBT) कभी भी पैसे लेकर चयन की गारंटी या निजी बैंक में शुल्क की मांग नहीं करते।',
          snippet: (lower.match(feeRegex) || [])[0] || 'Payment demanded for guaranteed scheme'
        });
        riskScore += 45;
      } else if (hasGuarantee) {
        redFlags.push({
          id: 'unrealistic_guarantee',
          severity: 'medium',
          titleEn: 'Unrealistic "100% Guaranteed" Claim',
          titleHi: 'अवास्तविक "100% गारंटी" का दावा',
          descEn: 'Statutory entrance exams and scholarships are strictly merit-based. Legitimate circulars never promise guaranteed selection.',
          descHi: 'सरकारी प्रवेश परीक्षाएं व छात्रवृत्तियां पूर्णतः योग्यता व आरक्षण नियमों पर आधारित होती हैं। आधिकारिक परिपत्र कभी 100% गारंटी का दावा नहीं करते।',
          snippet: (lower.match(guaranteeRegex) || [])[0]
        });
        riskScore += 20;
      }

      // 3. Sensitive Credentials (OTP / ATM PIN / CVV) Check
      const otpRegex = /(otp|one time password|atm pin|cvv|card number|share otp|send otp|bank password|netbanking password)/i;
      if (otpRegex.test(lower)) {
        redFlags.push({
          id: 'credential_theft',
          severity: 'critical',
          titleEn: 'Request for Sensitive Credentials (OTP / PIN / CVV)',
          titleHi: 'अति गोपनीय विवरण (OTP / PIN / CVV) की मांग',
          descEn: 'Severe Cyber Threat: Government portals never ask candidates to share OTPs, netbanking passwords or ATM PINs over SMS or WhatsApp.',
          descHi: 'अति संवेदनशील साइबर खतरा: कोई भी सरकारी विभाग या परीक्षा एजेंसी व्हाट्सएप या एसएमएस पर OTP, पिन या बैंक पासवर्ड साझा करने को नहीं कहती।',
          snippet: (lower.match(otpRegex) || [])[0]
        });
        riskScore += 45;
      }

      // 4. Urgency Pressure & Social Forwarding Tactics
      const urgencyRegex = /(last \d+\s*(?:hour|hr|minute|min)s?|only \d+ seats? left|expire|urgent|hurry|jaldi karein|last chance|forward to \d+|share with \d+|share in \d+ group|otherwise cancelled)/i;
      if (urgencyRegex.test(lower)) {
        redFlags.push({
          id: 'urgency_pressure',
          severity: 'medium',
          titleEn: 'Artificial Urgency & Forwarding Pressure',
          titleHi: 'कृत्रिम तात्कालिकता व फॉरवर्ड करने का दबाव',
          descEn: 'Scammers create artificial panic ("last 2 hours left", "forward to 5 groups") to prevent students from verifying facts on official portals.',
          descHi: 'धोखेबाज जल्दबाजी ("केवल 2 घंटे शेष", "5 ग्रुपों में भेजें") का दबाव बनाते हैं ताकि छात्र आधिकारिक वेबसाइट पर जांच न कर सकें।',
          snippet: (lower.match(urgencyRegex) || [])[0]
        });
        riskScore += 20;
      }

      // 5. Spelling Red Flags & Phishing Phrasing
      const typosRegex = /\b(goverment|govement|scolorship|scholership|registraton|offical|recreitment|recrutement|admision|free laptop yojana|free recharge)\b/i;
      if (typosRegex.test(lower)) {
        redFlags.push({
          id: 'spelling_red_flag',
          severity: 'medium',
          titleEn: 'Misspellings & Phishing Phrasing',
          titleHi: 'वर्तनी त्रुटियां व फ़िशिंग शब्दावली',
          descEn: 'Official departmental circulars undergo formal legal review and do not contain obvious spelling errors like "goverment" or promises of "free recharge".',
          descHi: 'सरकारी राजपत्रों में वर्तनी की ऐसी गंभीर त्रुटियां ("goverment", "scolorship") या मुफ्त रीचार्ज/लैपटॉप के भ्रामक वादे नहीं होते।',
          snippet: (lower.match(typosRegex) || [])[0]
        });
        riskScore += 15;
      }

      // Risk Level Determination
      let riskLevel = 'low';
      if (riskScore >= 60 || redFlags.some(r => r.severity === 'critical')) {
        riskLevel = 'high';
      } else if (riskScore >= 25 || redFlags.length >= 1) {
        riskLevel = 'medium';
      } else {
        riskLevel = 'low';
      }

      const displayScore = Math.min(100, Math.max(riskLevel === 'high' ? 80 : riskLevel === 'medium' ? 48 : 5, riskScore));

      return {
        riskLevel,
        riskScore: displayScore,
        redFlags,
        urlsFound: extractedUrls,
        hasOfficialDomain
      };
    }

    // Notice Explainer & "Is this real?" Checker View
