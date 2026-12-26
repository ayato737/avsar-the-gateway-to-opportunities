    export function getLevenshteinDistance(a, b) {
      if (a === b) return 0;
      if (!a.length) return b.length;
      if (!b.length) return a.length;
      const matrix = [];
      for (let i = 0; i <= b.length; i++) matrix[i] = [i];
      for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
      for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
          if (b.charAt(i - 1) === a.charAt(j - 1)) {
            matrix[i][j] = matrix[i - 1][j - 1];
          } else {
            matrix[i][j] = Math.min(
              matrix[i - 1][j - 1] + 1,
              matrix[i][j - 1] + 1,
              matrix[i - 1][j] + 1
            );
          }
        }
      }
      return matrix[b.length][a.length];
    }

    // Checks if a search token matches against target string with loose / typo tolerance
    export function tokenMatchesString(token, text) {
      if (!text) return false;
      const str = String(text).toLowerCase();
      const tok = token.toLowerCase();

      // 1. Exact substring match
      if (str.includes(tok)) return true;

      // 2. Acronym or prefix match (e.g. 'jee', 'nta', 'nsp', 'iit')
      if (tok.length <= 4 && str.split(/[\s,./-]+/).some(w => w.startsWith(tok))) return true;

      // 3. Typo tolerance across words in target string
      const words = str.split(/[\s,.:;!?()\/\\-]+/).filter(w => w.length >= 3);
      for (const word of words) {
        if (word === tok) return true;
        if (tok.length >= 3 && word.startsWith(tok)) return true;
        if (tok.length >= 4) {
          const maxDistance = tok.length >= 6 ? 2 : 1;
          if (Math.abs(word.length - tok.length) <= maxDistance) {
            if (getLevenshteinDistance(tok, word) <= maxDistance) {
              return true;
            }
          }
        }
      }
      return false;
    }

    // Unified multi-field opportunity search with loose partial matching & typo tolerance
    export function searchOpportunity(op, query) {
      if (!query || !query.trim()) {
        return { matches: true, score: 0, matchedField: null, matchedTokens: 0 };
      }

      const rawTokens = query.trim().toLowerCase().split(/\s+/).filter(t => t.length > 0);
      const stopwords = new Set(['for', 'in', 'and', 'the', 'of', 'to', 'with', 'a', 'an']);
      const tokens = rawTokens.length > 1 ? rawTokens.filter(t => !stopwords.has(t)) : rawTokens;

      const domain = (op.official_url || '').replace(/https?:\/\//i, '').replace(/\/.*$/, '');
      const tagsStr = (op.tags || []).join(' ');

      // Common organisation / portal associations
      const orgNames = {
        'nta': 'National Testing Agency NTA',
        'scholarships': 'National Scholarship Portal NSP DBT Ministry of Social Justice Minority Affairs',
        'swayam': 'SWAYAM NPTEL MOOCs IIT Madras IISc Ministry of Education MHRD',
        'cbse': 'Central Board of Secondary Education CBSE',
        'digilocker': 'Ministry of Electronics IT DigiLocker MeitY',
        'pminternship': 'Ministry of Corporate Affairs MCA PM Internship Scheme PMIS Top 500 Companies',
        'apprenticeshipindia': 'Ministry of Skill Development Entrepreneurship MSDE NAPS Apprenticeship India',
        'ncs': 'National Career Service Ministry of Labour Employment NCS',
        'pmvidyalaxmi': 'Department of Higher Education PM Vidyalaxmi Education Loan Collateral Free'
      };

      let orgContext = domain;
      for (const [k, v] of Object.entries(orgNames)) {
        if (domain.includes(k) || (op.id || '').includes(k)) {
          orgContext += ' ' + v;
        }
      }

      let costKeywords = '';
      if (op.cost === 'free' || op.cost === 'free-with-paid-exam') {
        costKeywords = 'free zero cost dbt stipend without fee';
      }

      let genderKeywords = '';
      if (op.gender === 'female' || (op.tags || []).includes('girl')) {
        genderKeywords = 'girl girls female women daughter ladli kanya mahila balika';
      }

      const fields = [
        { name: 'title', weight: 12, text: (op.title || '') + ' ' + (op.title_hi || '') },
        { name: 'organisation', weight: 9, text: orgContext },
        { name: 'tags', weight: 8, text: tagsStr },
        { name: 'category', weight: 7, text: op.category || '' },
        { name: 'benefit', weight: 6, text: (op.benefit || '') + ' ' + (op.benefit_hi || '') + ' ' + costKeywords + ' ' + genderKeywords },
        { name: 'who_can_apply', weight: 6, text: (op.who_can_apply || '') + ' ' + (op.levels || []).join(' ') + ' ' + (op.stream || []).join(' ') }
      ];

      let matchedTokens = 0;
      let totalScore = 0;
      let topMatchedField = null;

      for (const token of tokens) {
        let tokenFound = false;
        for (const f of fields) {
          if (tokenMatchesString(token, f.text)) {
            tokenFound = true;
            totalScore += f.weight;
            if (!topMatchedField || f.weight > topMatchedField.weight) {
              topMatchedField = f;
            }
            break;
          }
        }
        if (tokenFound) {
          matchedTokens++;
        }
      }

      const isMatch = tokens.length <= 2 
        ? matchedTokens === tokens.length 
        : matchedTokens >= Math.ceil(tokens.length * 0.7);

      return {
        matches: isMatch,
        score: isMatch ? totalScore : 0,
        matchedTokens,
        totalTokens: tokens.length,
        matchedField: topMatchedField ? topMatchedField.name : null
      };
    }

    // Highlighting component that marks search query tokens safely in text
