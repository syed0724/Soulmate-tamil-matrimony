const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');

// ─── MULTER SETUP ───
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/images/'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ok = allowed.test(path.extname(file.originalname).toLowerCase());
    ok ? cb(null, true) : cb(new Error('Only image files allowed!'));
  }
});

// ─── DASHBOARD ───
router.get('/dashboard', isAuthenticated, async (req, res) => {
  try {
    const userId = req.session.user.id;
    const oppositeGender = req.session.user.gender === 'male' ? 'female' : 'male';

    const [profiles] = await db.query('SELECT * FROM profiles WHERE user_id = ?', [userId]);
    const [interests_sent] = await db.query('SELECT COUNT(*) as count FROM interests WHERE sender_id = ?', [userId]);
    const [interests_received] = await db.query('SELECT COUNT(*) as count FROM interests WHERE receiver_id = ?', [userId]);
    const [shortlists] = await db.query('SELECT COUNT(*) as count FROM shortlist WHERE user_id = ?', [userId]);

    // Load suggested profiles (opposite gender, not self)
    const [suggested] = await db.query(
      `SELECT p.* FROM profiles p
       WHERE p.gender = ? AND p.user_id != ?
       ORDER BY p.is_premium DESC, p.created_at DESC
       LIMIT 8`,
      [oppositeGender, userId]
    );

    // Calculate match score for each suggested profile
    const myProfile = profiles[0] || null;

    function calcMatch(myP, targetP) {
      if (!myP || !targetP) return null;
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
      max += 10;
      score += 5;

      const pct = Math.round((score / max) * 100);
      return Math.min(99, Math.max(40, pct));
    }

    const suggestedWithScore = suggested.map(p => ({
      ...p,
      matchScore: calcMatch(myProfile, p)
    }));

    res.render('profile/dashboard', {
      title: 'My Dashboard - Soulmate',
      profile: myProfile,
      suggestedProfiles: suggestedWithScore,
      stats: {
        sent: interests_sent[0].count,
        received: interests_received[0].count,
        shortlisted: shortlists[0].count
      }
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

// ─── CREATE PROFILE ───
router.get('/create', isAuthenticated, async (req, res) => {
  const [existing] = await db.query('SELECT id FROM profiles WHERE user_id=?', [req.session.user.id]);
  if (existing.length > 0) return res.redirect('/profile/edit');
  res.render('profile/create', { title: 'Create Profile - Soulmate' });
});

router.post('/create', isAuthenticated, upload.single('photo'), async (req, res) => {
  try {
    const userId = req.session.user.id;
    const d = req.body;
    const photo = req.file ? req.file.filename : 'default.png';

    // Auto-generate profile ID
    const gender_prefix = req.session.user.gender === 'male' ? 'M' : 'F';
    const profileId = `SM-${gender_prefix}-${Date.now().toString().slice(-6)}`;

    // Calculate age
    const dob = new Date(d.date_of_birth);
    const age = Math.floor((new Date() - dob) / (365.25 * 24 * 60 * 60 * 1000));

    await db.query(`
      INSERT INTO profiles 
      (user_id, profile_id, full_name, date_of_birth, age, gender, height, weight, complexion, blood_group,
       marital_status, city, state, country, religion, caste, sub_caste, gothram, star, raasi, dosham,
       education, occupation, company_name, annual_income, work_location,
       father_name, father_occupation, mother_name, mother_occupation, siblings, family_type, family_status, native_place,
       about_me, hobbies, pref_age_min, pref_age_max, pref_education, pref_occupation, pref_location, pref_caste, photo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [userId, profileId, d.full_name, d.date_of_birth, age, req.session.user.gender,
       d.height, d.weight, d.complexion, d.blood_group,
       d.marital_status, d.city, d.state, d.country || 'India', d.religion, d.caste, d.sub_caste, d.gothram, d.star, d.raasi, d.dosham,
       d.education, d.occupation, d.company_name, d.annual_income, d.work_location,
       d.father_name, d.father_occupation, d.mother_name, d.mother_occupation, d.siblings, d.family_type, d.family_status, d.native_place,
       d.about_me, d.hobbies, d.pref_age_min || 22, d.pref_age_max || 35, d.pref_education, d.pref_occupation, d.pref_location, d.pref_caste, photo]
    );

    req.flash('success', 'Profile created successfully!');
    res.redirect('/profile/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to create profile. Please try again.');
    res.redirect('/profile/create');
  }
});

// ─── EDIT PROFILE ───
router.get('/edit', isAuthenticated, async (req, res) => {
  const [profiles] = await db.query('SELECT * FROM profiles WHERE user_id=?', [req.session.user.id]);
  if (profiles.length === 0) return res.redirect('/profile/create');
  res.render('profile/edit', { title: 'Edit Profile - Soulmate', profile: profiles[0] });
});

router.post('/edit', isAuthenticated, upload.single('photo'), async (req, res) => {
  try {
    const userId = req.session.user.id;
    const d = req.body;
    const dob = new Date(d.date_of_birth);
    const age = Math.floor((new Date() - dob) / (365.25 * 24 * 60 * 60 * 1000));

    let photoUpdate = '';
    let params = [d.full_name, d.date_of_birth, age, d.height, d.weight, d.complexion, d.blood_group,
      d.marital_status, d.city, d.state, d.country, d.religion, d.caste, d.sub_caste, d.gothram, d.star, d.raasi, d.dosham,
      d.education, d.occupation, d.company_name, d.annual_income, d.work_location,
      d.father_name, d.father_occupation, d.mother_name, d.mother_occupation, d.siblings, d.family_type, d.family_status, d.native_place,
      d.about_me, d.hobbies, d.pref_age_min, d.pref_age_max, d.pref_education, d.pref_occupation, d.pref_location, d.pref_caste];

    if (req.file) {
      photoUpdate = ', photo=?';
      params.push(req.file.filename);
    }

    params.push(userId);

    await db.query(`UPDATE profiles SET 
      full_name=?, date_of_birth=?, age=?, height=?, weight=?, complexion=?, blood_group=?,
      marital_status=?, city=?, state=?, country=?, religion=?, caste=?, sub_caste=?, gothram=?, star=?, raasi=?, dosham=?,
      education=?, occupation=?, company_name=?, annual_income=?, work_location=?,
      father_name=?, father_occupation=?, mother_name=?, mother_occupation=?, siblings=?, family_type=?, family_status=?, native_place=?,
      about_me=?, hobbies=?, pref_age_min=?, pref_age_max=?, pref_education=?, pref_occupation=?, pref_location=?, pref_caste=?
      ${photoUpdate} WHERE user_id=?`, params);

    req.flash('success', 'Profile updated successfully!');
    res.redirect('/profile/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update profile.');
    res.redirect('/profile/edit');
  }
});

// ─── MY INTERESTS (sent/received) ───
router.get('/interests', isAuthenticated, async (req, res) => {
  const userId = req.session.user.id;
  const [sent] = await db.query(`
    SELECT i.*, p.full_name, p.photo, p.city, p.occupation, p.profile_id
    FROM interests i JOIN profiles p ON p.user_id = i.receiver_id
    WHERE i.sender_id = ? ORDER BY i.sent_at DESC`, [userId]);

  const [received] = await db.query(`
    SELECT i.*, p.full_name, p.photo, p.city, p.occupation, p.profile_id, p.id as profile_db_id
    FROM interests i JOIN profiles p ON p.user_id = i.sender_id
    WHERE i.receiver_id = ? ORDER BY i.sent_at DESC`, [userId]);

  res.render('profile/interests', { title: 'My Interests - Soulmate', sent, received });
});

// ─── MY SHORTLIST ───
router.get('/shortlist', isAuthenticated, async (req, res) => {
  const userId = req.session.user.id;
  const [profiles] = await db.query(`
    SELECT p.*, s.added_at FROM shortlist s 
    JOIN profiles p ON p.user_id = s.profile_user_id
    WHERE s.user_id = ? ORDER BY s.added_at DESC`, [userId]);

  res.render('profile/shortlist', { title: 'My Shortlist - Soulmate', profiles });
});

// ─── TOGGLE SHORTLIST ───
router.post('/shortlist/toggle', isAuthenticated, async (req, res) => {
  const { profile_user_id } = req.body;
  const userId = req.session.user.id;
  const [existing] = await db.query('SELECT id FROM shortlist WHERE user_id=? AND profile_user_id=?', [userId, profile_user_id]);
  
  if (existing.length > 0) {
    await db.query('DELETE FROM shortlist WHERE user_id=? AND profile_user_id=?', [userId, profile_user_id]);
    res.json({ status: 'removed' });
  } else {
    await db.query('INSERT INTO shortlist (user_id, profile_user_id) VALUES (?,?)', [userId, profile_user_id]);
    res.json({ status: 'added' });
  }
});

module.exports = router;
