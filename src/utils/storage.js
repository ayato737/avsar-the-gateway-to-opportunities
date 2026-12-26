    export const safeStorage = {
      get: (key, defaultValue) => {
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            const item = window.localStorage.getItem(key);
            return item !== null ? JSON.parse(item) : defaultValue;
          }
        } catch (e) {
          console.warn(`localStorage read failed for ${key}:`, e);
        }
        return defaultValue;
      },
      set: (key, value) => {
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem(key, JSON.stringify(value));
          }
        } catch (e) {
          console.warn(`localStorage write failed for ${key}:`, e);
        }
      }
    };

    export function getTrackerStorageKey(user) {
      if (!user) return 'avsar_tracker_guest';
      if (user.isDemo) return 'avsar_tracker_demo_rohan';
      const safeName = (user.name || 'custom').toLowerCase().replace(/[^a-z0-9]/g, '_');
      return 'avsar_tracker_user_' + safeName;
    }

    // Per-user rank & percentile estimates localStorage key resolver (separate for demo vs custom login)
    export function getEstimatesStorageKey(user) {
      if (!user) return 'avsar_estimates_guest';
      if (user.isDemo) return 'avsar_estimates_demo_rohan';
      const safeName = (user.name || 'custom').toLowerCase().replace(/[^a-z0-9]/g, '_');
      return 'avsar_estimates_user_' + safeName;
    }

    // Kanban board 5 sequential status stages
    export const TRACKER_STAGES = [
      {
        id: 'saved',
        titleEn: 'Saved',
        titleHi: 'सहेजा गया',
        descEn: 'Shortlisted to review',
        descHi: 'समीक्षा हेतु सुरक्षित',
        color: 'blue',
        badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
        cardBorder: 'border-blue-300 dark:border-blue-800',
        headerBg: 'bg-blue-500/10 border-blue-200 dark:border-blue-800',
        accentDot: 'bg-blue-500',
        icon: 'starFilled'
      },
      {
        id: 'preparing',
        titleEn: 'Preparing',
        titleHi: 'तैयारी जारी',
        descEn: 'Docs collection & study',
        descHi: 'दस्तावेज व अध्ययन जारी',
        color: 'saffron',
        badgeClass: 'bg-saffron-50 text-saffron-700 dark:bg-saffron-950/60 dark:text-saffron-300 border-saffron-300 dark:border-saffron-800',
        cardBorder: 'border-saffron-300 dark:border-saffron-800',
        headerBg: 'bg-saffron-500/10 border-saffron-200 dark:border-saffron-800',
        accentDot: 'bg-saffron-500',
        icon: 'bookOpen'
      },
      {
        id: 'applied',
        titleEn: 'Applied',
        titleHi: 'आवेदन किया',
        descEn: 'Form submitted on portal',
        descHi: 'पोर्टल पर फॉर्म सबमिट',
        color: 'indigo',
        badgeClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
        cardBorder: 'border-indigo-300 dark:border-indigo-800',
        headerBg: 'bg-indigo-500/10 border-indigo-200 dark:border-indigo-800',
        accentDot: 'bg-indigo-500',
        icon: 'checkCircle'
      },
      {
        id: 'result_awaited',
        titleEn: 'Result Awaited',
        titleHi: 'परिणाम प्रतीक्षित',
        descEn: 'Exam given / In merit review',
        descHi: 'मेरिट / परिणाम की प्रतीक्षा',
        color: 'purple',
        badgeClass: 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800',
        cardBorder: 'border-purple-300 dark:border-purple-800',
        headerBg: 'bg-purple-500/10 border-purple-200 dark:border-purple-800',
        accentDot: 'bg-purple-500',
        icon: 'clock'
      },
      {
        id: 'done',
        titleEn: 'Done',
        titleHi: 'पूर्ण',
        descEn: 'Admitted / Benefit credited',
        descHi: 'प्रवेश / छात्रवृत्ति स्वीकृत',
        color: 'emerald',
        badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        cardBorder: 'border-emerald-300 dark:border-emerald-800',
        headerBg: 'bg-emerald-500/10 border-emerald-200 dark:border-emerald-800',
        accentDot: 'bg-emerald-500',
        icon: 'award'
      }
    ];
