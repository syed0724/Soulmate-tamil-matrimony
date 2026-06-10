const express = require('express');
const router = express.Router();
const db = require('../db');

// ── MATCH SCORE CALCULATOR ──
function calculateMatchScore(userProfile, targetProfile) {
  if (!userProfile || !targetProfile) return 0;
  let score = 0;
  let maxScore = 0;

  // Religion match (25 pts)
  maxScore += 25;
  if (userProfile.religion && targetProfile.religion &&
      userProfile.religion === targetProfile.religion) score += 25;

  // Caste match (20 pts)
  maxScore += 20;
  if (userProfile.caste && targetProfile.caste) {
    const uc = userProfile.caste.split('-')[0].trim().toLowerCase();
    const tc = targetProfile.caste.split('-')[0].trim().toLowerCase();
    if (uc === tc) score += 20;
    else if (userProfile.pref_caste && userProfile.pref_caste.toLowerCase().includes('any')) score += 10;
  }

  // Age preference match (20 pts)
  maxScore += 20;
  if (targetProfile.age && userProfile.pref_age_min && userProfile.pref_age_max) {
    if (targetProfile.age >= userProfile.pref_age_min && targetProfile.age <= userProfile.pref_age_max) {
      score += 20;
    } else if (Math.abs(targetProfile.age - userProfile.pref_age_min) <= 2 ||
               Math.abs(targetProfile.age - userProfile.pref_age_max) <= 2) {
      score += 10;
    }
  }

  // Star / Raasi match (15 pts)
  maxScore += 15;
  const compatibleRaasi = {
    'Mesham': ['Simham','Dhanusu','Midunam','Thulam'],
    'Rishabam': ['Kanni','Makaram','Kadagam','Viruchigam'],
    'Midunam': ['Thulam','Kumbam','Mesham','Dhanusu'],
    'Kadagam': ['Viruchigam','Meenam','Rishabam','Makaram'],
    'Simham': ['Mesham','Dhanusu','Midunam','Thulam'],
    'Kanni': ['Makaram','Rishabam','Kadagam','Meenam'],
    'Thulam': ['Kumbam','Midunam','Simham','Mesham'],
    'Viruchigam': ['Kadagam','Meenam','Rishabam','Kanni'],
    'Dhanusu': ['Mesham','Simham','Midunam','Kumbam'],
    'Makaram': ['Rishabam','Kanni','Kadagam','Viruchigam'],
    'Kumbam': ['Thulam','Midunam','Dhanusu','Simham'],
    'Meenam': ['Viruchigam','Kadagam','Kanni','Makaram']
  };
  if (userProfile.raasi && targetProfile.raasi) {
    if (userProfile.raasi === targetProfile.raasi) score += 15;
    else if (compatibleRaasi[userProfile.raasi] &&
             compatibleRaasi[userProfile.raasi].includes(targetProfile.raasi)) score += 10;
  }

  // Location match (10 pts)
  maxScore += 10;
  if (userProfile.city && targetProfile.city) {
    if (userProfile.city.toLowerCase() === targetProfile.city.toLowerCase()) score += 10;
    else if (userProfile.state && targetProfile.state &&
             userProfile.state.toLowerCase() === targetProfile.state.toLowerCase()) score += 5;
  }

  // Education level match (10 pts)
  maxScore += 10;
  if (userProfile.pref_education && targetProfile.education) {
    const prefEdu = userProfile.pref_education.toLowerCase();
    const tgtEdu = targetProfile.education.toLowerCase();
    if (prefEdu.includes('any') || tgtEdu.includes(prefEdu.split(' ')[0])) score += 10;
    else score += 5;
  }

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 50;
  // Minimum 40%, max 99%
  return Math.min(99, Math.max(40, percentage));
}

// ── HOME PAGE ── (no profiles shown — must login first)
router.get('/', async (req, res) => {
  // If already logged in, go to dashboard
  if (req.session.user) {
    return res.redirect('/profile/dashboard');
  }
  try {
    const [stats] = await db.query(`SELECT
      (SELECT COUNT(*) FROM users) as total_users,
      (SELECT COUNT(*) FROM profiles) as total_profiles,
      (SELECT COUNT(*) FROM interests WHERE status='accepted') as total_matches`);

    res.render('home', {
      title: 'Soulmate - Tamil Matrimony',
      stats: stats[0]
    });
  } catch (err) {
    console.error(err);
    res.render('home', { title: 'Soulmate - Tamil Matrimony', stats: {} });
  }
});

// ── SEARCH PAGE ── (login required)
router.get('/search', async (req, res) => {
  if (!req.session.user) {
    req.flash && req.flash('error', 'Please login to search profiles.');
    return res.redirect('/auth/login');
  }
  try {
    const { gender, age_min, age_max, religion, caste, education, location } = req.query;
    let conditions = ['1=1'];
    let params = [];

    if (gender) { conditions.push('p.gender = ?'); params.push(gender); }
    if (age_min) { conditions.push('p.age >= ?'); params.push(age_min); }
    if (age_max) { conditions.push('p.age <= ?'); params.push(age_max); }
    if (religion) { conditions.push('p.religion = ?'); params.push(religion); }
    if (caste && caste !== 'All') { conditions.push('p.caste LIKE ?'); params.push(`%${caste}%`); }
    if (education) { conditions.push('p.education LIKE ?'); params.push(`%${education}%`); }
    if (location) { conditions.push('(p.city LIKE ? OR p.state LIKE ?)'); params.push(`%${location}%`, `%${location}%`); }

    const [profiles] = await db.query(
      `SELECT p.*, u.email FROM profiles p JOIN users u ON p.user_id = u.id
       WHERE ${conditions.join(' AND ')} ORDER BY p.is_premium DESC, p.created_at DESC`,
      params
    );

    // Get logged-in user's profile for match score
    let myProfile = null;
    if (req.session.user) {
      const [mp] = await db.query('SELECT * FROM profiles WHERE user_id=?', [req.session.user.id]);
      myProfile = mp[0] || null;
    }

    const profilesWithScore = profiles.map(p => ({
      ...p,
      matchScore: myProfile ? calculateMatchScore(myProfile, p) : null
    }));

    res.render('search', {
      title: 'Search Profiles - Soulmate',
      profiles: profilesWithScore,
      filters: req.query
    });
  } catch (err) {
    console.error(err);
    res.render('search', { title: 'Search Profiles - Soulmate', profiles: [], filters: {} });
  }
});

// ── VIEW SINGLE PROFILE ── (login required)
router.get('/view/:id', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/auth/login');
  }
  try {
    const [rows] = await db.query(
      `SELECT p.*, u.email, u.name FROM profiles p
       JOIN users u ON p.user_id = u.id WHERE p.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.render('404', { title: '404' });

    let isShortlisted = false;
    let interestStatus = null;
    let matchScore = null;

    if (req.session.user) {
      const [sl] = await db.query(
        'SELECT id FROM shortlist WHERE user_id=? AND profile_user_id=?',
        [req.session.user.id, rows[0].user_id]
      );
      isShortlisted = sl.length > 0;

      const [intr] = await db.query(
        'SELECT status FROM interests WHERE sender_id=? AND receiver_id=?',
        [req.session.user.id, rows[0].user_id]
      );
      interestStatus = intr.length > 0 ? intr[0].status : null;

      // Calculate match score
      const [mp] = await db.query('SELECT * FROM profiles WHERE user_id=?', [req.session.user.id]);
      if (mp[0]) matchScore = calculateMatchScore(mp[0], rows[0]);
    }

    res.render('view-profile', {
      title: `${rows[0].full_name} - Soulmate`,
      profile: rows[0],
      isShortlisted,
      interestStatus,
      matchScore
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

module.exports = router;
