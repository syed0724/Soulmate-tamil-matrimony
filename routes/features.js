const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');

// ── PROFILE STRENGTH CALCULATOR ──
function calcStrength(profile) {
  if (!profile) return { score: 0, percent: 0, missing: [], level: 'Incomplete' };

  const checks = [
    { field: 'photo',          label: 'Add profile photo',         weight: 15 },
    { field: 'about_me',       label: 'Write about yourself',      weight: 10 },
    { field: 'education',      label: 'Add education details',     weight: 8  },
    { field: 'occupation',     label: 'Add occupation',            weight: 8  },
    { field: 'annual_income',  label: 'Add annual income',         weight: 5  },
    { field: 'city',           label: 'Add your city',             weight: 5  },
    { field: 'star',           label: 'Add your star (natchathiram)', weight: 8 },
    { field: 'raasi',          label: 'Add your raasi',            weight: 8  },
    { field: 'caste',          label: 'Add caste details',         weight: 7  },
    { field: 'height',         label: 'Add your height',           weight: 5  },
    { field: 'father_name',    label: 'Add father\'s name',        weight: 5  },
    { field: 'mother_name',    label: 'Add mother\'s name',        weight: 5  },
    { field: 'hobbies',        label: 'Add hobbies & interests',   weight: 5  },
    { field: 'native_place',   label: 'Add native place',          weight: 3  },
    { field: 'blood_group',    label: 'Add blood group',           weight: 3  },
  ];

  let score = 0;
  const missing = [];
  const completed = [];

  checks.forEach(c => {
    const val = profile[c.field];
    const isDone = val && val !== 'default.png' && String(val).trim() !== '';
    if (isDone) {
      score += c.weight;
      completed.push({ label: c.label, weight: c.weight });
    } else {
      missing.push({ label: c.label, weight: c.weight });
    }
  });

  const maxScore = checks.reduce((s, c) => s + c.weight, 0);
  const percent = Math.round((score / maxScore) * 100);

  let level = 'Incomplete';
  if (percent >= 90) level = 'Excellent';
  else if (percent >= 75) level = 'Good';
  else if (percent >= 55) level = 'Average';
  else if (percent >= 35) level = 'Basic';

  return { score, percent, missing: missing.slice(0, 5), completed, level, total: maxScore };
}

// ── PROFILE STRENGTH PAGE ──
router.get('/strength', isAuthenticated, async (req, res) => {
  try {
    const [profiles] = await db.query('SELECT * FROM profiles WHERE user_id=?', [req.session.user.id]);
    const profile = profiles[0] || null;
    const strength = calcStrength(profile);

    res.render('features/strength', {
      title: 'Profile Strength - Soulmate',
      profile,
      strength
    });
  } catch (err) {
    console.error(err);
    res.redirect('/profile/dashboard');
  }
});

// ── DAILY MATCHES PAGE ──
router.get('/daily-matches', isAuthenticated, async (req, res) => {
  const userId = req.session.user.id;
  const oppositeGender = req.session.user.gender === 'male' ? 'female' : 'male';

  try {
    const [myProfile] = await db.query('SELECT * FROM profiles WHERE user_id=?', [userId]);
    const myP = myProfile[0] || null;

    // Check if daily matches already generated for today
    const today = new Date().toISOString().slice(0, 10);
    const [existing] = await db.query(
      'SELECT * FROM daily_matches WHERE user_id=? AND suggested_date=?',
      [userId, today]
    );

    let dailyMatchIds = [];

    if (existing.length === 0) {
      // Generate 3 fresh daily matches
      const [candidates] = await db.query(`
        SELECT p.* FROM profiles p
        WHERE p.gender=? AND p.user_id != ?
        AND p.user_id NOT IN (
          SELECT receiver_id FROM interests WHERE sender_id=?
          UNION SELECT sender_id FROM interests WHERE receiver_id=?
        )
        ORDER BY RAND() LIMIT 10
      `, [oppositeGender, userId, userId, userId]);

      // Score and pick top 3
      const scored = candidates.map(p => ({
        ...p,
        matchScore: calcMatchScore(myP, p)
      })).sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);

      for (const p of scored) {
        await db.query(
          'INSERT INTO daily_matches (user_id, matched_user_id, match_score, suggested_date) VALUES (?,?,?,?)',
          [userId, p.user_id, p.matchScore, today]
        );
        dailyMatchIds.push({ ...p });
      }
    } else {
      // Load existing daily matches
      for (const dm of existing) {
        const [p] = await db.query('SELECT * FROM profiles WHERE user_id=?', [dm.matched_user_id]);
        if (p[0]) dailyMatchIds.push({ ...p[0], matchScore: dm.match_score });
      }
    }

    // Mark as viewed
    await db.query(
      'UPDATE daily_matches SET is_viewed=TRUE WHERE user_id=? AND suggested_date=?',
      [userId, today]
    );

    const strength = calcStrength(myP);
    const nextRefresh = new Date();
    nextRefresh.setHours(24, 0, 0, 0);
    const hoursLeft = Math.ceil((nextRefresh - new Date()) / (1000 * 60 * 60));

    res.render('features/daily-matches', {
      title: 'Daily Matches - Soulmate',
      matches: dailyMatchIds,
      strength,
      hoursLeft,
      today: new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })
    });
  } catch (err) {
    console.error(err);
    res.redirect('/profile/dashboard');
  }
});

// Match score calculator (reused from home.js logic)
function calcMatchScore(myP, targetP) {
  if (!myP || !targetP) return 50;
  let score = 0, max = 0;

  max += 25; if (myP.religion && targetP.religion && myP.religion === targetP.religion) score += 25;
  max += 20;
  if (myP.caste && targetP.caste) {
    const mc = myP.caste.split('-')[0].trim().toLowerCase();
    const tc = targetP.caste.split('-')[0].trim().toLowerCase();
    if (mc === tc) score += 20;
    else if (myP.pref_caste && myP.pref_caste.toLowerCase().includes('any')) score += 10;
  }
  max += 20;
  if (targetP.age && myP.pref_age_min && myP.pref_age_max) {
    if (targetP.age >= myP.pref_age_min && targetP.age <= myP.pref_age_max) score += 20;
    else score += 5;
  }
  const compatRaasi = {
    'Mesham':['Simham','Dhanusu','Midunam','Thulam'],
    'Rishabam':['Kanni','Makaram','Kadagam','Viruchigam'],
    'Midunam':['Thulam','Kumbam','Mesham','Dhanusu'],
    'Kadagam':['Viruchigam','Meenam','Rishabam','Makaram'],
    'Simham':['Mesham','Dhanusu','Midunam','Thulam'],
    'Kanni':['Makaram','Rishabam','Kadagam','Meenam'],
    'Thulam':['Kumbam','Midunam','Simham','Mesham'],
    'Viruchigam':['Kadagam','Meenam','Rishabam','Kanni'],
    'Dhanusu':['Mesham','Simham','Midunam','Kumbam'],
    'Makaram':['Rishabam','Kanni','Kadagam','Viruchigam'],
    'Kumbam':['Thulam','Midunam','Dhanusu','Simham'],
    'Meenam':['Viruchigam','Kadagam','Kanni','Makaram']
  };
  max += 15;
  if (myP.raasi && targetP.raasi) {
    if (myP.raasi === targetP.raasi) score += 15;
    else if (compatRaasi[myP.raasi] && compatRaasi[myP.raasi].includes(targetP.raasi)) score += 10;
  }
  max += 10;
  if (myP.city && targetP.city && myP.city.toLowerCase() === targetP.city.toLowerCase()) score += 10;
  else if (myP.state && targetP.state && myP.state.toLowerCase() === targetP.state.toLowerCase()) score += 5;
  max += 10; score += 5;

  const pct = Math.round((score / max) * 100);
  return Math.min(99, Math.max(40, pct));
}

module.exports = { router, calcStrength };
