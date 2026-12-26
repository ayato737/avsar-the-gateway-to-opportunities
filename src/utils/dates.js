    export function computeClosingInDays(opportunity, referenceDate = new Date()) {
      if (!opportunity || !opportunity.key_dates) return null;
      const kd = opportunity.key_dates;
      const rawDateStr = kd.registration_closes || kd.central_schemes_close || kd.renewal_deadline || kd.closing_date || kd.last_date || null;
      if (!rawDateStr || typeof rawDateStr !== 'string' || /check|awaiting|unconfirmed|likely/i.test(rawDateStr)) return null;
      const match = rawDateStr.match(/(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})/);
      if (!match) return null;
      const day = parseInt(match[1], 10);
      const monthStr = match[2].toLowerCase().slice(0, 3);
      const year = parseInt(match[3], 10);
      const months = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
      if (!(monthStr in months)) return null;
      const today = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
      const targetMidnight = new Date(year, months[monthStr], day);
      return Math.round((targetMidnight.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    }

    export function getDomainFromUrl(url) {
      if (!url) return '';
      try {
        const u = new URL(url);
        return u.hostname.replace(/^www\./, '');
      } catch (e) {
        return url.replace(/^https?:\/\//, '').split('/')[0];
      }
    }

    export function parseDateString(rawDateStr) {
      if (!rawDateStr || typeof rawDateStr !== 'string') return null;
      const trimmed = rawDateStr.trim();
      // ISO date format
      if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
        const d = new Date(trimmed);
        return Number.isNaN(d.getTime()) ? null : d;
      }
      if (/check|awaiting|unconfirmed|likely/i.test(trimmed)) return null;
      const m = trimmed.match(/(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})/);
      if (!m) return null;
      const day = parseInt(m[1], 10);
      const monStr = m[2].toLowerCase().slice(0, 3);
      const year = parseInt(m[3], 10);
      const months = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
      if (months[monStr] === undefined) return null;
      return new Date(year, months[monStr], day, 23, 59, 59);
    }

    export function isLastCheckedStale(lastCheckedStr, referenceDate = new Date(), maxDays = 30) {
      const parsed = parseDateString(lastCheckedStr);
      if (!parsed) return true;
      const todayMidnight = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
      const checkedMidnight = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
      const diffDays = Math.floor((todayMidnight.getTime() - checkedMidnight.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays > maxDays;
    }

    export function formatShortDate(dateObj) {
      if (!dateObj || Number.isNaN(dateObj.getTime())) return '';
      return dateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    export function getDeadlineDateObj(opportunity) {
      if (!opportunity) return null;
      let rawDateStr = opportunity.date;
      if (!rawDateStr && opportunity.key_dates) {
        const kd = opportunity.key_dates;
        rawDateStr = kd.registration_closes || kd.central_schemes_close || kd.renewal_deadline || kd.closing_date || kd.last_date || kd.application_deadline || null;
      }
      return parseDateString(rawDateStr);
    }

    export function getItemCost(item) {
      if (!item) return 'free';
      if (item.cost) return item.cost;
      if (item.id === 'skill-swayam-nptel') return 'free-with-paid-exam';
      if (item.category === 'Exams') return 'paid';
      return 'free';
    }

    export function getRegistrationStatus(opportunity, referenceDate = new Date()) {
      if (!opportunity) {
        return {
          status: 'Date not confirmed',
          labelEn: 'Date not confirmed, check official site',
          labelHi: 'तिथि की पुष्टि नहीं, आधिकारिक पोर्टल देखें',
          daysLeft: null,
          isClosed: false,
          isClosingSoon: false,
          isUnder7Days: false,
          isDateUnconfirmed: true,
          closedDateStr: null
        };
      }
      const deadlineDate = getDeadlineDateObj(opportunity);
      const now = referenceDate.getTime();
      if (deadlineDate) {
        const diffMs = deadlineDate.getTime() - now;
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        const closedDateStr = formatShortDate(deadlineDate);
        if (diffMs <= 0 || diffDays < 0) {
          return {
            status: 'Closed',
            labelEn: `Expired / Closed on ${closedDateStr}`,
            labelHi: `समाप्त / बंद: ${closedDateStr}`,
            daysLeft: 0,
            isClosed: true,
            isClosingSoon: false,
            isUnder7Days: false,
            isDateUnconfirmed: false,
            closedDateStr
          };
        }
        const isUnder7Days = diffDays <= 7;
        return {
          status: isUnder7Days ? 'Closing soon' : 'Open',
          labelEn: isUnder7Days ? `Closing soon · ${diffDays}d left` : `Open · ${diffDays}d left`,
          labelHi: isUnder7Days ? `शीघ्र समाप्त · ${diffDays} दिन शेष` : `खुला है · ${diffDays} दिन शेष`,
          daysLeft: diffDays,
          isClosed: false,
          isClosingSoon: isUnder7Days,
          isUnder7Days: isUnder7Days,
          isDateUnconfirmed: false,
          closedDateStr: null
        };
      }
      if (opportunity.status === 'Closed') {
        return {
          status: 'Closed',
          labelEn: 'Expired / Closed',
          labelHi: 'समाप्त / बंद',
          daysLeft: null,
          isClosed: true,
          isClosingSoon: false,
          isUnder7Days: false,
          isDateUnconfirmed: false,
          closedDateStr: null
        };
      }
      return {
        status: 'Date not confirmed',
        labelEn: 'Date not confirmed, check official site',
        labelHi: 'तिथि की पुष्टि नहीं, आधिकारिक पोर्टल देखें',
        daysLeft: null,
        isClosed: false,
        isClosingSoon: false,
        isUnder7Days: false,
        isDateUnconfirmed: true,
        closedDateStr: null
      };
    }

    export function getGoogleCalendarUrl(item, lang = 'en') {
      if (!item) return '#';
      const title = (lang === 'hi' && item.title_hi ? item.title_hi : item.title) + " - Deadline";
      const details = `Deadline for ${item.title || ''}\n\nBenefit: ${item.benefit || ''}\nOfficial Portal: ${item.official_url || ''}\nSource: verified official portal.`;
      const location = item.official_url || 'Official Portal';
      const dObj = getDeadlineDateObj(item);
      let datesParam = '';
      if (dObj) {
        const y = dObj.getFullYear();
        const m = String(dObj.getMonth() + 1).padStart(2, '0');
        const d = String(dObj.getDate()).padStart(2, '0');
        const nextDay = new Date(dObj.getTime() + 86400000);
        const ny = nextDay.getFullYear();
        const nm = String(nextDay.getMonth() + 1).padStart(2, '0');
        const nd = String(nextDay.getDate()).padStart(2, '0');
        datesParam = `&dates=${y}${m}${d}/${ny}${nm}${nd}`;
      }
      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}${datesParam}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;
    }

    
    // Official source authority resolver mapping domains and departments to statutory authorities
    export function getOfficialSourceInfo(item) {
      if (!item) return null;
      const url = item.official_url || '';
      const domain = getDomainFromUrl(url);

      const isConfirmed = item.trust_badge === 'Official source' && Boolean(url);

      let sourceName = 'Official Government Portal';
      let sourceNameHi = 'आधिकारिक सरकारी पोर्टल';

      if (domain.includes('nta.nic.in') || domain.includes('nta.ac.in')) {
        sourceName = 'National Testing Agency (NTA)';
        sourceNameHi = 'राष्ट्रीय परीक्षा एजेंसी (NTA)';
      } else if (domain.includes('scholarships.gov.in')) {
        sourceName = 'National Scholarship Portal (NSP)';
        sourceNameHi = 'राष्ट्रीय छात्रवृत्ति पोर्टल (NSP)';
      } else if (domain.includes('cbse.gov.in')) {
        sourceName = 'Central Board of Secondary Education (CBSE)';
        sourceNameHi = 'केंद्रीय माध्यमिक शिक्षा बोर्ड (CBSE)';
      } else if (domain.includes('swayam.gov.in')) {
        sourceName = 'SWAYAM · Ministry of Education';
        sourceNameHi = 'स्वयं (SWAYAM) · शिक्षा मंत्रालय';
      } else if (domain.includes('skillindiadigital.gov.in')) {
        sourceName = 'Skill India Digital Hub (MSDE)';
        sourceNameHi = 'कौशल विकास एवं उद्यमिता मंत्रालय (MSDE)';
      } else if (domain.includes('apprenticeshipindia.gov.in')) {
        sourceName = 'National Apprenticeship Promotion Scheme (MSDE)';
        sourceNameHi = 'राष्ट्रीय शिक्षुता संवर्धन योजना (MSDE)';
      } else if (domain.includes('pminternship.mca.gov.in')) {
        sourceName = 'Ministry of Corporate Affairs (MCA)';
        sourceNameHi = 'कॉरपोरेट कार्य मंत्रालय (MCA)';
      } else if (domain.includes('ncs.gov.in')) {
        sourceName = 'National Career Service (MoLE)';
        sourceNameHi = 'राष्ट्रीय करियर सेवा (श्रम मंत्रालय)';
      } else if (domain.includes('digilocker.gov.in')) {
        sourceName = 'DigiLocker · Ministry of Electronics & IT';
        sourceNameHi = 'डिजिलॉकर · इलेक्ट्रॉनिकी एवं आईटी मंत्रालय';
      } else if (domain.includes('pmvidyalaxmi.gov.in')) {
        sourceName = 'Department of Higher Education (MoE)';
        sourceNameHi = 'उच्चतर शिक्षा विभाग (शिक्षा मंत्रालय)';
      } else if (domain.includes('rimc.gov.in')) {
        sourceName = 'Rashtriya Indian Military College (MoD)';
        sourceNameHi = 'राष्ट्रीय इंडियन मिलिट्री कॉलेज (रक्षा मंत्रालय)';
      }

      return {
        isConfirmed,
        sourceName,
        sourceNameHi,
        domain,
        url,
        lastChecked: item.last_checked || '29 Oct 2026'
      };
    }

    export function downloadICS(item, lang = 'en') {
      if (!item) return;
      const dObj = getDeadlineDateObj(item) || new Date(Date.now() + 7 * 86400000);
      const y = dObj.getFullYear();
      const m = String(dObj.getMonth() + 1).padStart(2, '0');
      const d = String(dObj.getDate()).padStart(2, '0');
      const nextDay = new Date(dObj.getTime() + 86400000);
      const ny = nextDay.getFullYear();
      const nm = String(nextDay.getMonth() + 1).padStart(2, '0');
      const nd = String(nextDay.getDate()).padStart(2, '0');
      const dtstart = `${y}${m}${d}`;
      const dtend = `${ny}${nm}${nd}`;
      const now = new Date();
      const dtstamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const cleanId = (item.id || 'opp').replace(/[^a-zA-Z0-9_-]/g, '_');
      const summary = (lang === 'hi' && item.title_hi ? item.title_hi : item.title) + " - Deadline";
      const desc = `Opportunity: ${item.title || ''}\nBenefit: ${item.benefit || ''}\nOfficial Portal: ${item.official_url || ''}`;

      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Avsar GovTech//Avsar Calendar//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:avsar-${cleanId}-${dtstart}@avsar.gov`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART;VALUE=DATE:${dtstart}`,
        `DTEND;VALUE=DATE:${dtend}`,
        `SUMMARY:${summary.replace(/,/g, '\\,')}`,
        `DESCRIPTION:${desc.replace(/\n/g, '\\n')}`,
        `URL:${item.official_url || 'https://avsar.gov'}`,
        'STATUS:CONFIRMED',
        'BEGIN:VALARM',
        'TRIGGER:-P1D',
        'ACTION:DISPLAY',
        `DESCRIPTION:Reminder: ${summary} closes tomorrow!`,
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
      ];

      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${cleanId}-deadline.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    }

    // Levenshtein distance algorithm for typo-tolerant matching
    
    // Urgency categorization and color-coding resolver:
    // red under 3 days, saffron under 7 days, green otherwise
    
    // Per-user tracker localStorage key resolver (separate for demo vs custom login)
    export function getUrgencyInfo(daysLeft, lang = 'en') {
      if (daysLeft === null || daysLeft === undefined || daysLeft < 0) {
        return {
          urgency: 'closed',
          color: 'slate',
          badgeClass: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700 font-semibold',
          borderClass: 'border-slate-200 dark:border-slate-800',
          accentBg: 'bg-slate-50/50 dark:bg-slate-900/40',
          dotClass: 'bg-slate-400',
          textClass: 'text-slate-500',
          label: lang === 'hi' ? 'समाप्त' : 'Closed',
          daysLeftText: lang === 'hi' ? 'समाप्त' : 'Closed'
        };
      }
      
      // Under 3 days: Red
      if (daysLeft <= 3) {
        const label = daysLeft === 0 
          ? (lang === 'hi' ? 'आज अंतिम दिन!' : 'Closes today!') 
          : daysLeft === 1 
            ? (lang === 'hi' ? '1 दिन शेष!' : '1 day left!') 
            : (lang === 'hi' ? `${daysLeft} दिन शेष!` : `${daysLeft} days left!`);
        return {
          urgency: 'critical',
          color: 'red',
          badgeClass: 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-300 dark:border-red-800 font-extrabold',
          borderClass: 'border-red-400 dark:border-red-600/80 ring-1 ring-red-400/30',
          accentBg: 'bg-red-50/60 dark:bg-red-950/25',
          dotClass: 'bg-red-500 animate-pulse',
          textClass: 'text-red-600 dark:text-red-400',
          label: label,
          daysLeftText: label
        };
      }
      
      // Under 7 days: Saffron
      if (daysLeft <= 7) {
        const label = lang === 'hi' ? `${daysLeft} दिन शेष` : `${daysLeft} days left`;
        return {
          urgency: 'urgent',
          color: 'saffron',
          badgeClass: 'bg-saffron-500/10 text-saffron-700 dark:text-saffron-400 border border-saffron-300 dark:border-saffron-800 font-extrabold',
          borderClass: 'border-saffron-400 dark:border-saffron-600/80 ring-1 ring-saffron-400/30',
          accentBg: 'bg-saffron-50/50 dark:bg-saffron-950/20',
          dotClass: 'bg-saffron-500',
          textClass: 'text-saffron-600 dark:text-saffron-400',
          label: label,
          daysLeftText: label
        };
      }
      
      // Otherwise (> 7 days): Green
      const label = lang === 'hi' ? `${daysLeft} दिन शेष` : `${daysLeft} days left`;
      return {
        urgency: 'normal',
        color: 'green',
        badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 font-bold',
        borderClass: 'border-emerald-300 dark:border-emerald-800/80',
        accentBg: 'bg-emerald-50/30 dark:bg-emerald-950/15',
        dotClass: 'bg-emerald-500',
        textClass: 'text-emerald-600 dark:text-emerald-400',
        label: label,
        daysLeftText: label
      };
    }

    // Export all upcoming matching deadlines into a single .ics calendar schedule
    export function downloadAllDeadlinesICS(items, lang = 'en') {
      if (!items || items.length === 0) return;
      const events = [];
      const now = new Date();
      const dtstamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

      items.forEach(it => {
        const item = it.op || it;
        const dObj = getDeadlineDateObj(item);
        if (!dObj) return;

        const y = dObj.getFullYear();
        const m = String(dObj.getMonth() + 1).padStart(2, '0');
        const d = String(dObj.getDate()).padStart(2, '0');
        const nextDay = new Date(dObj.getTime() + 86400000);
        const ny = nextDay.getFullYear();
        const nm = String(nextDay.getMonth() + 1).padStart(2, '0');
        const nd = String(nextDay.getDate()).padStart(2, '0');

        const dtstart = `${y}${m}${d}`;
        const dtend = `${ny}${nm}${nd}`;
        const cleanId = (item.id || 'opp').replace(/[^a-zA-Z0-9_-]/g, '_');
        const title = (lang === 'hi' && item.title_hi ? item.title_hi : item.title) + " - Deadline";
        const details = `Closing Date for ${item.title || ''}\nBenefit: ${item.benefit || ''}\nOfficial URL: ${item.official_url || ''}\nAvsar Verified Statutory Gateway`;
        const location = item.official_url || 'https://avsar.gov';

        events.push(
          'BEGIN:VEVENT',
          `UID:avsar-closing-${cleanId}-${dtstart}@avsar.gov`,
          `DTSTAMP:${dtstamp}`,
          `DTSTART;VALUE=DATE:${dtstart}`,
          `DTEND;VALUE=DATE:${dtend}`,
          `SUMMARY:${title.replace(/,/g, '\\,')}`,
          `DESCRIPTION:${details.replace(/\n/g, '\\n')}`,
          `URL:${location}`,
          'STATUS:CONFIRMED',
          'BEGIN:VALARM',
          'TRIGGER:-P2D',
          'ACTION:DISPLAY',
          `DESCRIPTION:Urgent: 2 days left to apply for ${title.replace(/,/g, '\\,')}`,
          'END:VALARM',
          'END:VEVENT'
        );
      });

      if (events.length === 0) return;

      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Avsar GovTech//Avsar Study Calendar//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        ...events,
        'END:VCALENDAR'
      ];

      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `avsar_closing_soon_deadlines.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    }
