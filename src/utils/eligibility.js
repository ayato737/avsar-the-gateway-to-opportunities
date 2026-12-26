import { EMBEDDED_OPPORTUNITIES } from '../data/opportunities';

    export const EDU_LABELS_EN = {
      '10th': 'Class 10th',
      '12th_pcm': 'Class 12th (PCM)',
      '12th_other': 'Class 12th (Bio/Comm/Arts)',
      '12th': 'Class 12th',
      'iti_diploma': 'ITI / Diploma',
      'ug': 'Undergraduate (UG)',
      'UG': 'Undergraduate (UG)',
      'pg': 'Postgraduate (PG)',
      'PG': 'Postgraduate (PG)',
      'School': 'School'
    };
    export const EDU_LABELS_HI = {
      '10th': 'कक्षा 10वीं',
      '12th_pcm': 'कक्षा 12वीं (PCM)',
      '12th_other': 'कक्षा 12वीं (बायो/कॉमर्स/आर्ट्स)',
      '12th': 'कक्षा 12वीं',
      'iti_diploma': 'आईटीआई / डिप्लोमा',
      'ug': 'स्नातक (UG)',
      'UG': 'स्नातक (UG)',
      'pg': 'स्नातकोत्तर (PG)',
      'PG': 'स्नातकोत्तर (PG)',
      'School': 'विद्यालय'
    };
    export const STREAM_LABELS_EN = {
      'pcm': 'Science (PCM)',
      'pcb': 'Science (PCB / Biology)',
      'commerce': 'Commerce',
      'arts': 'Arts / Humanities',
      'any': 'General / Any'
    };
    export const STREAM_LABELS_HI = {
      'pcm': 'विज्ञान (PCM)',
      'pcb': 'जीव विज्ञान (PCB)',
      'commerce': 'वाणिज्य (Commerce)',
      'arts': 'कला / मानविकी',
      'any': 'सामान्य / कोई भी'
    };
    export const INCOME_BANDS = {
      'below_1.5': { val: 1.5, en: 'Up to ₹1.5 Lakh/yr', hi: '₹1.5 लाख तक' },
      '1.5_to_2.5': { val: 2.5, en: '₹1.5–2.5 Lakh/yr', hi: '₹1.5–2.5 लाख' },
      '2.5_to_8': { val: 8.0, en: '₹2.5–8 Lakh/yr', hi: '₹2.5–8 लाख' },
      'above_8': { val: 15.0, en: 'Above ₹8 Lakh/yr', hi: '₹8 लाख से अधिक' }
    };
    export const STATE_LABELS_EN = {
      'all_india': 'All India (National)',
      'delhi': 'Delhi',
      'bihar': 'Bihar',
      'up': 'Uttar Pradesh',
      'maharashtra': 'Maharashtra',
      'rajasthan': 'Rajasthan',
      'mp': 'Madhya Pradesh',
      'other': 'Other State / UT'
    };
    export const STATE_LABELS_HI = {
      'all_india': 'अखिल भारतीय',
      'delhi': 'दिल्ली',
      'bihar': 'बिहार',
      'up': 'उत्तर प्रदेश',
      'maharashtra': 'महाराष्ट्र',
      'rajasthan': 'राजस्थान',
      'mp': 'मध्य प्रदेश',
      'other': 'अन्य राज्य / UT'
    };
    export const GENDER_LABELS_EN = {
      'male': 'Male',
      'female': 'Female',
      'other': 'Other'
    };
    export const GENDER_LABELS_HI = {
      'male': 'पुरुष',
      'female': 'महिला',
      'other': 'अन्य'
    };

    export function formatRequiredLevels(opLevels, lang) {
      if (!Array.isArray(opLevels) || opLevels.length === 0) {
        return lang === 'hi' ? 'अधिसूचना में निर्दिष्ट नहीं' : 'Not specified in notice';
      }
      if (opLevels.includes('School') && opLevels.includes('UG') && opLevels.includes('PG')) {
        return lang === 'hi' ? 'सभी स्तर (10वीं से PG)' : 'All levels (10th to PG)';
      }
      const map = lang === 'hi' ? EDU_LABELS_HI : EDU_LABELS_EN;
      const seen = new Set();
      const labels = [];
      const specificExists = opLevels.some(l => !['School', 'UG', 'PG'].includes(l));
      for (const lv of opLevels) {
        if (specificExists && (lv === 'School' || (lv === 'UG' && opLevels.includes('ug')) || (lv === 'PG' && opLevels.includes('pg')))) {
          continue;
        }
        const label = map[lv] || lv;
        if (!seen.has(label)) {
          seen.add(label);
          labels.push(label);
        }
      }
      return labels.join(', ');
    }

    export function evaluateEligibility(profile, opportunity) {
      const op = opportunity || {};
      const prof = profile || {};
      const rules = [];

      // 1. Education Level (levels)
      const opLevels = Array.isArray(op.levels) && op.levels.length > 0 ? op.levels : null;
      const edu = prof.educationLevel ? String(prof.educationLevel).trim() : '';
      const studentEduEn = edu ? (EDU_LABELS_EN[edu] || edu) : 'Not provided';
      const studentEduHi = edu ? (EDU_LABELS_HI[edu] || edu) : 'दर्ज नहीं';

      if (!opLevels) {
        rules.push({
          key: 'levels',
          weight: 25,
          name: 'Education Level',
          nameHi: 'शिक्षा स्तर',
          pass: null,
          status: 'not_specified',
          studentValue: studentEduEn,
          studentValueHi: studentEduHi,
          requiredValue: 'Not specified in notice',
          requiredValueHi: 'अधिसूचना में निर्दिष्ट नहीं',
          reasonEn: 'Education level is not specified in the official notice.',
          reasonHi: 'आधिकारिक अधिसूचना में शिक्षा स्तर निर्दिष्ट नहीं है।'
        });
      } else {
        const reqEduEn = formatRequiredLevels(opLevels, 'en');
        const reqEduHi = formatRequiredLevels(opLevels, 'hi');
        if (!edu) {
          rules.push({
            key: 'levels',
            weight: 25,
            name: 'Education Level',
            nameHi: 'शिक्षा स्तर',
            pass: null,
            status: 'missing_profile',
            studentValue: 'Not provided',
            studentValueHi: 'दर्ज नहीं',
            requiredValue: reqEduEn,
            requiredValueHi: reqEduHi,
            reasonEn: `Education Level: select your qualification (requires ${reqEduEn})`,
            reasonHi: `शिक्षा स्तर: अपनी योग्यता चुनें (आवश्यक: ${reqEduHi})`
          });
        } else {
          const isUniversalEdu = opLevels.includes('School') && opLevels.includes('UG') && opLevels.includes('PG');
          const hasSpecificSchool = opLevels.some(l => ['10th', '12th', '12th_pcm', '12th_other', 'iti_diploma'].includes(l));
          let eduMatch = false;
          if (isUniversalEdu) {
            eduMatch = true;
          } else if (edu === '12th_pcm') {
            eduMatch = opLevels.includes('12th_pcm') || opLevels.includes('12th') || (!hasSpecificSchool && opLevels.includes('School'));
          } else if (edu === '12th_other') {
            eduMatch = opLevels.includes('12th_other') || opLevels.includes('12th') || (!hasSpecificSchool && opLevels.includes('School'));
          } else if (edu === '10th') {
            eduMatch = opLevels.includes('10th') || (!hasSpecificSchool && opLevels.includes('School'));
          } else if (edu === 'iti_diploma') {
            eduMatch = opLevels.includes('iti_diploma');
          } else if (edu === 'ug' || edu === 'UG') {
            eduMatch = opLevels.includes('ug') || opLevels.includes('UG');
          } else if (edu === 'pg' || edu === 'PG') {
            eduMatch = opLevels.includes('pg') || opLevels.includes('PG');
          } else {
            eduMatch = opLevels.includes(edu);
          }

          rules.push({
            key: 'levels',
            weight: 25,
            name: 'Education Level',
            nameHi: 'शिक्षा स्तर',
            pass: eduMatch,
            status: eduMatch ? 'pass' : 'fail',
            studentValue: studentEduEn,
            studentValueHi: studentEduHi,
            requiredValue: reqEduEn,
            requiredValueHi: reqEduHi,
            reasonEn: eduMatch
              ? `Education Level: ${studentEduEn} is eligible`
              : `Education Level: you have ${studentEduEn}, requires ${reqEduEn}`,
            reasonHi: eduMatch
              ? `शिक्षा स्तर: आपकी योग्यता (${studentEduHi}) पात्र है`
              : `शिक्षा स्तर: आपकी योग्यता ${studentEduHi} है, आवश्यक: ${reqEduHi}`
          });
        }
      }

      // 2. Academic Stream (stream)
      const opStream = Array.isArray(op.stream) && op.stream.length > 0 ? op.stream : null;
      const inferredStream = prof.stream ? String(prof.stream).trim().toLowerCase() : (edu === '12th_pcm' ? 'pcm' : '');
      const studentStreamEn = inferredStream ? (STREAM_LABELS_EN[inferredStream] || inferredStream.toUpperCase()) : 'Not provided';
      const studentStreamHi = inferredStream ? (STREAM_LABELS_HI[inferredStream] || inferredStream.toUpperCase()) : 'दर्ज नहीं';

      if (!opStream) {
        rules.push({
          key: 'stream',
          weight: 20,
          name: 'Stream',
          nameHi: 'संकाय',
          pass: null,
          status: 'not_specified',
          studentValue: studentStreamEn,
          studentValueHi: studentStreamHi,
          requiredValue: 'Not specified in notice',
          requiredValueHi: 'अधिसूचना में निर्दिष्ट नहीं',
          reasonEn: 'Subject stream is not specified in the official notice.',
          reasonHi: 'आधिकारिक अधिसूचना में संकाय निर्दिष्ट नहीं है।'
        });
      } else if (opStream.includes('any')) {
        rules.push({
          key: 'stream',
          weight: 20,
          name: 'Stream',
          nameHi: 'संकाय',
          pass: true,
          status: 'pass',
          studentValue: inferredStream ? studentStreamEn : 'Any',
          studentValueHi: inferredStream ? studentStreamHi : 'कोई भी',
          requiredValue: 'Any stream',
          requiredValueHi: 'सभी संकाय',
          reasonEn: 'Stream: open to all academic streams',
          reasonHi: 'संकाय: सभी शैक्षणिक संकायों के लिए खुला'
        });
      } else {
        const reqStreamEn = opStream.map(s => STREAM_LABELS_EN[s] || s.toUpperCase()).join(' / ');
        const reqStreamHi = opStream.map(s => STREAM_LABELS_HI[s] || s.toUpperCase()).join(' / ');
        if (!inferredStream) {
          rules.push({
            key: 'stream',
            weight: 20,
            name: 'Stream',
            nameHi: 'संकाय',
            pass: null,
            status: 'missing_profile',
            studentValue: 'Not provided',
            studentValueHi: 'दर्ज नहीं',
            requiredValue: reqStreamEn,
            requiredValueHi: reqStreamHi,
            reasonEn: `Stream: specify your subject stream (requires ${reqStreamEn})`,
            reasonHi: `संकाय: अपना विषय संकाय चुनें (आवश्यक: ${reqStreamHi})`
          });
        } else {
          const streamOk = opStream.includes(inferredStream);
          rules.push({
            key: 'stream',
            weight: 20,
            name: 'Stream',
            nameHi: 'संकाय',
            pass: streamOk,
            status: streamOk ? 'pass' : 'fail',
            studentValue: studentStreamEn,
            studentValueHi: studentStreamHi,
            requiredValue: reqStreamEn,
            requiredValueHi: reqStreamHi,
            reasonEn: streamOk
              ? `Stream: ${studentStreamEn} matches requirement`
              : `Stream: your stream is ${studentStreamEn}, requires ${reqStreamEn}`,
            reasonHi: streamOk
              ? `संकाय: ${studentStreamHi} पात्र है`
              : `संकाय: आपका संकाय ${studentStreamHi} है, आवश्यक: ${reqStreamHi}`
          });
        }
      }

      // 3. Age (min_age, max_age)
      const minAge = (op.min_age !== undefined && op.min_age !== null) ? Number(op.min_age) : null;
      const maxAge = (op.max_age !== undefined && op.max_age !== null) ? Number(op.max_age) : null;
      const hasAge = prof.age !== undefined && prof.age !== null && prof.age !== '' && !Number.isNaN(Number(prof.age));
      const studentAge = hasAge ? Number(prof.age) : null;

      if (minAge === null && maxAge === null) {
        rules.push({
          key: 'age',
          weight: 10,
          name: 'Age',
          nameHi: 'आयु',
          pass: null,
          status: 'not_specified',
          studentValue: studentAge !== null ? `${studentAge} yrs` : 'Not provided',
          studentValueHi: studentAge !== null ? `${studentAge} वर्ष` : 'दर्ज नहीं',
          requiredValue: 'Not specified in notice',
          requiredValueHi: 'अधिसूचना में निर्दिष्ट नहीं',
          reasonEn: 'Age limit is not specified in the official notice.',
          reasonHi: 'आधिकारिक अधिसूचना में आयु सीमा निर्दिष्ट नहीं है।'
        });
      } else {
        const reqAgeEn = (minAge !== null && maxAge !== null)
          ? `${minAge}–${maxAge} yrs`
          : (minAge !== null ? `Min ${minAge} yrs` : `Max ${maxAge} yrs`);
        const reqAgeHi = (minAge !== null && maxAge !== null)
          ? `${minAge}–${maxAge} वर्ष`
          : (minAge !== null ? `न्यूनतम ${minAge} वर्ष` : `अधिकतम ${maxAge} वर्ष`);

        if (studentAge === null) {
          rules.push({
            key: 'age',
            weight: 10,
            name: 'Age',
            nameHi: 'आयु',
            pass: null,
            status: 'missing_profile',
            studentValue: 'Not provided',
            studentValueHi: 'दर्ज नहीं',
            requiredValue: reqAgeEn,
            requiredValueHi: reqAgeHi,
            reasonEn: `Age: enter your age to confirm (${reqAgeEn})`,
            reasonHi: `आयु: पुष्टि के लिए अपनी आयु दर्ज करें (${reqAgeHi})`
          });
        } else {
          const tooYoung = minAge !== null && studentAge < minAge;
          const tooOld = maxAge !== null && studentAge > maxAge;
          const ageOk = !tooYoung && !tooOld;
          let reasonEn = `Age: you are ${studentAge}, within allowed range (${reqAgeEn})`;
          let reasonHi = `आयु: आपकी आयु ${studentAge} वर्ष निर्धारित सीमा (${reqAgeHi}) के भीतर है`;
          if (tooYoung) {
            reasonEn = `Age: you are ${studentAge}, minimum required is ${minAge}`;
            reasonHi = `आयु: आपकी आयु ${studentAge} वर्ष है, न्यूनतम ${minAge} वर्ष आवश्यक है`;
          } else if (tooOld) {
            reasonEn = `Age: you are ${studentAge}, maximum allowed is ${maxAge}`;
            reasonHi = `आयु: आपकी आयु ${studentAge} वर्ष है, अधिकतम ${maxAge} वर्ष अनुमन्य है`;
          }

          rules.push({
            key: 'age',
            weight: 10,
            name: 'Age',
            nameHi: 'आयु',
            pass: ageOk,
            status: ageOk ? 'pass' : 'fail',
            studentValue: `${studentAge} yrs`,
            studentValueHi: `${studentAge} वर्ष`,
            requiredValue: reqAgeEn,
            requiredValueHi: reqAgeHi,
            reasonEn,
            reasonHi
          });
        }
      }

      // 4. Social Category (categories)
      const rawCats = Array.isArray(op.categories)
        ? op.categories.filter(c => c && c !== 'Essential Portals')
        : [];
      const cat = prof.category ? String(prof.category).trim() : '';

      if (rawCats.length === 0) {
        rules.push({
          key: 'category',
          weight: 15,
          name: 'Category',
          nameHi: 'श्रेणी',
          pass: null,
          status: 'not_specified',
          studentValue: cat || 'Not provided',
          studentValueHi: cat || 'दर्ज नहीं',
          requiredValue: 'Not specified in notice',
          requiredValueHi: 'अधिसूचना में निर्दिष्ट नहीं',
          reasonEn: 'Category restriction is not specified in the official notice.',
          reasonHi: 'आधिकारिक अधिसूचना में श्रेणी सीमा निर्दिष्ट नहीं है।'
        });
      } else {
        const allStandardCats = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'].every(c => rawCats.includes(c));
        const reqCatsEn = allStandardCats ? 'All categories' : rawCats.join(', ');
        const reqCatsHi = allStandardCats ? 'सभी श्रेणियां' : rawCats.join(', ');

        if (!cat) {
          rules.push({
            key: 'category',
            weight: 15,
            name: 'Category',
            nameHi: 'श्रेणी',
            pass: null,
            status: 'missing_profile',
            studentValue: 'Not provided',
            studentValueHi: 'दर्ज नहीं',
            requiredValue: reqCatsEn,
            requiredValueHi: reqCatsHi,
            reasonEn: `Category: select your category (${reqCatsEn})`,
            reasonHi: `श्रेणी: अपनी श्रेणी चुनें (${reqCatsHi})`
          });
        } else {
          const catOk = rawCats.includes(cat);
          rules.push({
            key: 'category',
            weight: 15,
            name: 'Category',
            nameHi: 'श्रेणी',
            pass: catOk,
            status: catOk ? 'pass' : 'fail',
            studentValue: cat,
            studentValueHi: cat,
            requiredValue: reqCatsEn,
            requiredValueHi: reqCatsHi,
            reasonEn: catOk
              ? `Category: ${cat} is eligible`
              : `Category: you are ${cat}, restricted to ${reqCatsEn}`,
            reasonHi: catOk
              ? `श्रेणी: ${cat} वर्ग पात्र है`
              : `श्रेणी: आपकी श्रेणी ${cat} है, केवल ${reqCatsHi} पात्र हैं`
          });
        }
      }

      // 5. Gender (gender)
      const opGender = op.gender ? String(op.gender).trim().toLowerCase() : '';
      const gender = prof.gender ? String(prof.gender).trim().toLowerCase() : '';
      const genderLabelEn = gender === 'female' ? 'Female' : gender === 'male' ? 'Male' : gender === 'other' ? 'Other' : 'Not provided';
      const genderLabelHi = gender === 'female' ? 'महिला / छात्रा' : gender === 'male' ? 'पुरुष / छात्र' : gender === 'other' ? 'अन्य' : 'दर्ज नहीं';

      if (!opGender) {
        rules.push({
          key: 'gender',
          weight: 10,
          name: 'Gender',
          nameHi: 'लिंग',
          pass: null,
          status: 'not_specified',
          studentValue: genderLabelEn,
          studentValueHi: genderLabelHi,
          requiredValue: 'Not specified in notice',
          requiredValueHi: 'अधिसूचना में निर्दिष्ट नहीं',
          reasonEn: 'Gender criteria is not specified in the official notice.',
          reasonHi: 'आधिकारिक अधिसूचना में लिंग मानदंड निर्दिष्ट नहीं है।'
        });
      } else if (opGender === 'all') {
        rules.push({
          key: 'gender',
          weight: 10,
          name: 'Gender',
          nameHi: 'लिंग',
          pass: true,
          status: 'pass',
          studentValue: gender ? genderLabelEn : 'Any',
          studentValueHi: gender ? genderLabelHi : 'कोई भी',
          requiredValue: 'All genders',
          requiredValueHi: 'सभी (छात्र व छात्राएं)',
          reasonEn: 'Gender: open to all genders',
          reasonHi: 'लिंग: सभी के लिए खुला'
        });
      } else {
        const reqGenderEn = opGender === 'female' ? 'Female only' : opGender;
        const reqGenderHi = opGender === 'female' ? 'केवल छात्राएं (Female)' : opGender;
        if (!gender) {
          rules.push({
            key: 'gender',
            weight: 10,
            name: 'Gender',
            nameHi: 'लिंग',
            pass: null,
            status: 'missing_profile',
            studentValue: 'Not provided',
            studentValueHi: 'दर्ज नहीं',
            requiredValue: reqGenderEn,
            requiredValueHi: reqGenderHi,
            reasonEn: `Gender: select your gender (${reqGenderEn})`,
            reasonHi: `लिंग: अपना लिंग चुनें (${reqGenderHi})`
          });
        } else {
          const genderOk = gender === opGender;
          rules.push({
            key: 'gender',
            weight: 10,
            name: 'Gender',
            nameHi: 'लिंग',
            pass: genderOk,
            status: genderOk ? 'pass' : 'fail',
            studentValue: genderLabelEn,
            studentValueHi: genderLabelHi,
            requiredValue: reqGenderEn,
            requiredValueHi: reqGenderHi,
            reasonEn: genderOk
              ? `Gender: ${genderLabelEn} is eligible`
              : `Gender: you are ${genderLabelEn}, restricted to ${reqGenderEn}`,
            reasonHi: genderOk
              ? `लिंग: ${genderLabelHi} पात्र है`
              : `लिंग: आप ${genderLabelHi} हैं, यह योजना ${reqGenderHi} के लिए है`
          });
        }
      }

      // 6. Family Income (max_income_lakh)
      const maxIncome = (op.max_income_lakh !== undefined && op.max_income_lakh !== null) ? Number(op.max_income_lakh) : null;
      const numericIncome = (prof.incomeLakh !== undefined && prof.incomeLakh !== null && prof.incomeLakh !== '')
        ? Number(prof.incomeLakh)
        : (prof.familyIncomeLakh !== undefined && prof.familyIncomeLakh !== null && prof.familyIncomeLakh !== '')
          ? Number(prof.familyIncomeLakh)
          : null;
      const bandInfo = prof.incomeRange ? INCOME_BANDS[prof.incomeRange] : null;
      const hasIncome = (numericIncome !== null && !Number.isNaN(numericIncome)) || Boolean(bandInfo);
      const studentIncomeVal = numericIncome !== null && !Number.isNaN(numericIncome) ? numericIncome : (bandInfo ? bandInfo.val : null);
      const studentIncomeEn = numericIncome !== null && !Number.isNaN(numericIncome) ? `₹${numericIncome} Lakh/yr` : (bandInfo ? bandInfo.en : 'Not provided');
      const studentIncomeHi = numericIncome !== null && !Number.isNaN(numericIncome) ? `₹${numericIncome} लाख/वर्ष` : (bandInfo ? bandInfo.hi : 'दर्ज नहीं');

      if (maxIncome === null) {
        rules.push({
          key: 'income',
          weight: 15,
          name: 'Family Income',
          nameHi: 'पारिवारिक आय',
          pass: null,
          status: 'not_specified',
          studentValue: studentIncomeEn,
          studentValueHi: studentIncomeHi,
          requiredValue: 'Not specified in notice',
          requiredValueHi: 'अधिसूचना में निर्दिष्ट नहीं',
          reasonEn: 'Family income ceiling is not specified in the official notice.',
          reasonHi: 'आधिकारिक अधिसूचना में पारिवारिक आय सीमा निर्दिष्ट नहीं है।'
        });
      } else {
        const reqIncEn = `Max ₹${maxIncome} Lakh/yr`;
        const reqIncHi = `अधिकतम ₹${maxIncome} लाख/वर्ष`;
        if (!hasIncome) {
          rules.push({
            key: 'income',
            weight: 15,
            name: 'Family Income',
            nameHi: 'पारिवारिक आय',
            pass: null,
            status: 'missing_profile',
            studentValue: 'Not provided',
            studentValueHi: 'दर्ज नहीं',
            requiredValue: reqIncEn,
            requiredValueHi: reqIncHi,
            reasonEn: `Family Income: provide annual income (${reqIncEn})`,
            reasonHi: `पारिवारिक आय: वार्षिक आय चुनें (${reqIncHi})`
          });
        } else {
          const incOk = studentIncomeVal <= maxIncome;
          rules.push({
            key: 'income',
            weight: 15,
            name: 'Family Income',
            nameHi: 'पारिवारिक आय',
            pass: incOk,
            status: incOk ? 'pass' : 'fail',
            studentValue: studentIncomeEn,
            studentValueHi: studentIncomeHi,
            requiredValue: reqIncEn,
            requiredValueHi: reqIncHi,
            reasonEn: incOk
              ? `Family Income: ${studentIncomeEn} is within ₹${maxIncome} Lakh limit`
              : `Family Income: ${studentIncomeEn} exceeds maximum ₹${maxIncome} Lakh`,
            reasonHi: incOk
              ? `पारिवारिक आय: ${studentIncomeHi} अधिकतम सीमा (₹${maxIncome} लाख) के भीतर है`
              : `पारिवारिक आय: ${studentIncomeHi} अधिकतम सीमा ₹${maxIncome} लाख से अधिक है`
          });
        }
      }

      // 7. State / Domicile (states)
      const opStates = Array.isArray(op.states) && op.states.length > 0 ? op.states : null;
      const state = prof.state ? String(prof.state).trim() : '';
      const studentStateEn = state ? (STATE_LABELS_EN[state] || state.toUpperCase()) : 'Not provided';
      const studentStateHi = state ? (STATE_LABELS_HI[state] || state.toUpperCase()) : 'दर्ज नहीं';

      if (!opStates) {
        rules.push({
          key: 'state',
          weight: 3,
          name: 'State',
          nameHi: 'राज्य',
          pass: null,
          status: 'not_specified',
          studentValue: studentStateEn,
          studentValueHi: studentStateHi,
          requiredValue: 'Not specified in notice',
          requiredValueHi: 'अधिसूचना में निर्दिष्ट नहीं',
          reasonEn: 'State restriction is not specified in the official notice.',
          reasonHi: 'आधिकारिक अधिसूचना में राज्य सीमा निर्दिष्ट नहीं है।'
        });
      } else if (opStates.includes('all')) {
        rules.push({
          key: 'state',
          weight: 3,
          name: 'State',
          nameHi: 'राज्य',
          pass: true,
          status: 'pass',
          studentValue: state ? studentStateEn : 'Any',
          studentValueHi: state ? studentStateHi : 'कोई भी',
          requiredValue: 'All India',
          requiredValueHi: 'अखिल भारतीय',
          reasonEn: 'State: open to all Indian States & UTs',
          reasonHi: 'राज्य: भारत के सभी राज्यों एवं केंद्र शासित प्रदेशों के लिए खुला'
        });
      } else {
        const reqStatesEn = opStates.map(s => STATE_LABELS_EN[s] || s.toUpperCase()).join(', ');
        const reqStatesHi = opStates.map(s => STATE_LABELS_HI[s] || s.toUpperCase()).join(', ');
        if (!state || state === 'all_india') {
          rules.push({
            key: 'state',
            weight: 3,
            name: 'State',
            nameHi: 'राज्य',
            pass: null,
            status: 'missing_profile',
            studentValue: state ? studentStateEn : 'Not provided',
            studentValueHi: state ? studentStateHi : 'दर्ज नहीं',
            requiredValue: reqStatesEn,
            requiredValueHi: reqStatesHi,
            reasonEn: `State: select your home state (requires ${reqStatesEn})`,
            reasonHi: `राज्य: अपना गृह राज्य चुनें (आवश्यक: ${reqStatesHi})`
          });
        } else {
          const stateOk = opStates.includes(state);
          rules.push({
            key: 'state',
            weight: 3,
            name: 'State',
            nameHi: 'राज्य',
            pass: stateOk,
            status: stateOk ? 'pass' : 'fail',
            studentValue: studentStateEn,
            studentValueHi: studentStateHi,
            requiredValue: reqStatesEn,
            requiredValueHi: reqStatesHi,
            reasonEn: stateOk
              ? `State: ${studentStateEn} domicile matches`
              : `State: you are from ${studentStateEn}, restricted to ${reqStatesEn}`,
            reasonHi: stateOk
              ? `राज्य: ${studentStateHi} अधिवास पात्र है`
              : `राज्य: आपका राज्य ${studentStateHi} है, केवल ${reqStatesHi} के लिए`
          });
        }
      }

      const hasFailure = rules.some(r => r.pass === false);
      const hasMissingProfile = rules.some(r => r.status === 'missing_profile');
      const verdict = hasFailure ? 'not_eligible' : (hasMissingProfile ? 'cannot_confirm' : 'eligible');

      return { verdict, rules };
    }

    if (typeof window !== 'undefined') {
      window.evaluateEligibility = evaluateEligibility;
    }

    // 5 console.assert test cases for evaluateEligibility
    export function runEligibilityTests() {
      const findOp = (id) => EMBEDDED_OPPORTUNITIES.find(o => o.id === id);
      const jeeOp = findOp('exam-jee-main-2027-s1');
      const girlSchOp = findOp('sch-cbse-single-girl-child-2027');
      const pmisOp = findOp('intern-pm-internship-scheme');
      const nspOp = findOp('sch-nsp-2026-27-general');

      // Test 1: Demo student Rohan Kumar is eligible for JEE Main 2027
      const rohan = {
        age: 18, educationLevel: '12th_pcm', stream: 'pcm',
        category: 'OBC', state: 'delhi', gender: 'male', incomeRange: '1.5_to_2.5', isSet: true
      };
      const t1 = evaluateEligibility(rohan, jeeOp);
      console.assert(t1.verdict === 'eligible', 'Test 1 failed: Rohan should be eligible for JEE Main', t1);

      // Test 2: Age over max_age fails deterministically with clear message
      const overAgeOp = { ...pmisOp, max_age: 22 };
      const t2 = evaluateEligibility({ ...rohan, age: 24 }, overAgeOp);
      const t2AgeRule = t2.rules.find(r => r.key === 'age');
      console.assert(
        t2.verdict === 'not_eligible' && t2AgeRule && t2AgeRule.pass === false && t2AgeRule.reasonEn.includes('24') && t2AgeRule.reasonEn.includes('22'),
        'Test 2 failed: Age 24 > max 22 should fail', t2
      );

      // Test 3: Male student is not eligible for female-only CBSE Single Girl Child Scholarship
      const t3 = evaluateEligibility(rohan, girlSchOp);
      const t3GenderRule = t3.rules.find(r => r.key === 'gender');
      console.assert(
        t3.verdict === 'not_eligible' && t3GenderRule && t3GenderRule.pass === false,
        'Test 3 failed: Male student should be ineligible for female-only scholarship', t3
      );

      // Test 4: Missing required profile field (age) produces cannot_confirm
      const missingAgeProfile = { educationLevel: 'ug', stream: 'any', category: 'General', state: 'delhi', gender: 'female', incomeRange: 'below_1.5' };
      const t4 = evaluateEligibility(missingAgeProfile, pmisOp);
      console.assert(t4.verdict === 'cannot_confirm', 'Test 4 failed: Missing required age should yield cannot_confirm', t4);

      // Test 5: Null field on opportunity (min_age/max_age null on NSP) shows "Not specified in notice" without failing
      const t5 = evaluateEligibility(rohan, nspOp);
      const t5AgeRule = t5.rules.find(r => r.key === 'age');
      console.assert(
        t5.verdict === 'eligible' && t5AgeRule && t5AgeRule.pass === null && t5AgeRule.requiredValue === 'Not specified in notice',
        'Test 5 failed: Null age fields on NSP should show Not specified in notice and remain eligible', t5
      );
    }

export function evaluateMatch(op, profile, lang = 'en') {
      if (!profile || !profile.isSet) return null;

      const elig = evaluateEligibility(profile, op);
      const whyMatches = [];
      const missing = [];
      let score = 0;
      const isEligible = elig.verdict === 'eligible';

      for (const rule of elig.rules) {
        const reasonText = lang === 'hi' ? rule.reasonHi : rule.reasonEn;
        if (rule.pass === true || rule.status === 'not_specified') {
          score += rule.weight || 0;
          whyMatches.push(reasonText);
        } else {
          missing.push(reasonText);
        }
      }

      // Career Interests (Weight: 2 pts)
      const interest = (profile.interests || 'all').toLowerCase();
      const tags = (op.tags || []).map(t => t.toLowerCase());
      if (interest === 'all' || tags.includes(interest) || (op.category || '').toLowerCase().includes(interest)) {
        score += 2;
        whyMatches.push(lang === 'hi' ? 'रुचि: आपकी करियर प्राथमिकता के अनुकूल' : 'Interests: Aligns with career ambition');
      }

      score = Math.min(100, Math.max(0, score));
      if (!isEligible && score > 65) {
        score = 65;
      }

      return {
        matches: isEligible,
        isEligible,
        score,
        whyMatches,
        missing
      };
    }

    // Status Badge Component

    // Status badge component
