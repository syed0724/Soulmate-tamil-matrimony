const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const SECRET = 'soulmate2024';

function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false });
    req.userId = jwt.verify(token, SECRET).userId;
    req.userGender = jwt.verify(token, SECRET).gender;
    next();
  } catch { res.status(401).json({ success: false, message: 'Invalid token' }); }
}

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [users] = await db.query('SELECT * FROM users WHERE email=?', [email]);
    if (!users.length) return res.json({ success: false, message: 'Email not found' });
    const ok = await bcrypt.compare(password, users[0].password);
    if (!ok) return res.json({ success: false, message: 'Wrong password' });
    const u = users[0];
    const token = jwt.sign({ userId: u.id, gender: u.gender }, SECRET, { expiresIn: '7d' });
    const [p] = await db.query('SELECT id FROM profiles WHERE user_id=?', [u.id]);
    res.json({ success: true, token, user: { id: u.id, name: u.name, email: u.email, gender: u.gender }, hasProfile: p.length > 0 });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, gender } = req.body;
    const [ex] = await db.query('SELECT id FROM users WHERE email=?', [email]);
    if (ex.length) return res.json({ success: false, message: 'Email exists' });
    const hash = await bcrypt.hash(password, 10);
    const [r] = await db.query('INSERT INTO users (name,email,password,gender) VALUES (?,?,?,?)', [name, email, hash, gender]);
    const token = jwt.sign({ userId: r.insertId, gender }, SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, user: { id: r.insertId, name, email, gender }, hasProfile: false });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/dashboard', auth, async (req, res) => {
  try {
    const [me] = await db.query('SELECT gender FROM users WHERE id=?', [req.userId]);
    const opp = me[0]?.gender === 'female' ? 'male' : 'female';
    const [profiles] = await db.query(`SELECT p.*, u.gender, CONCAT('SM-',UPPER(LEFT(u.gender,1)),'-',p.id) AS profile_id FROM profiles p JOIN users u ON p.user_id=u.id WHERE u.gender=? AND u.id!=? ORDER BY p.id DESC LIMIT 20`, [opp, req.userId]);
    const scored = profiles.map(p => ({ ...p, matchScore: Math.min(99, 50 + Math.floor(Math.random() * 45)) }));
    res.json({ success: true, profiles: scored });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/profiles', auth, async (req, res) => {
  try {
    const { gender, religion, age_min, age_max, location } = req.query;
    let sql = `SELECT p.*, u.gender, CONCAT('SM-',UPPER(LEFT(u.gender,1)),'-',p.id) AS profile_id FROM profiles p JOIN users u ON p.user_id=u.id WHERE u.id!=?`;
    const params = [req.userId];
    if (gender) { sql += ' AND u.gender=?'; params.push(gender); }
    if (religion) { sql += ' AND p.religion=?'; params.push(religion); }
    if (age_min) { sql += ' AND p.age>=?'; params.push(+age_min); }
    if (age_max) { sql += ' AND p.age<=?'; params.push(+age_max); }
    if (location) { sql += ' AND (p.city LIKE ? OR p.state LIKE ?)'; params.push(`%${location}%`, `%${location}%`); }
    sql += ' ORDER BY p.id DESC LIMIT 50';
    const [profiles] = await db.query(sql, params);
    res.json({ success: true, profiles: profiles.map(p => ({ ...p, matchScore: Math.min(99, 45 + Math.floor(Math.random() * 50)) })) });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/my-profile', auth, async (req, res) => {
  try {
    const [r] = await db.query('SELECT * FROM profiles WHERE user_id=?', [req.userId]);
    res.json({ success: r.length > 0, profile: r[0] || null });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.post('/profile/create', auth, async (req, res) => {
  try {
    const d = req.body;
    const age = d.date_of_birth ? Math.floor((new Date() - new Date(d.date_of_birth)) / 31557600000) : 25;
    const pid = `SM-${req.userGender === 'female' ? 'F' : 'M'}-${Date.now()}`;
    await db.query(`INSERT INTO profiles (user_id,profile_id,full_name,age,date_of_birth,height,religion,caste,star,raasi,dosham,city,state,country,education,occupation,annual_income,father_name,mother_name,about_me,hobbies,photo) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [req.userId, pid, d.full_name, age, d.date_of_birth || null, d.height || null, d.religion, d.caste || null, d.star || null, d.raasi || null, d.dosham || 'No', d.city, d.state || 'Tamil Nadu', d.country || 'India', d.education || null, d.occupation || null, d.annual_income || null, d.father_name || null, d.mother_name || null, d.about_me || null, d.hobbies || null, 'default.png']);
    res.json({ success: true, message: 'Profile created!' });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.post('/profile/update', auth, async (req, res) => {
  try {
    const d = req.body;
    const age = d.date_of_birth ? Math.floor((new Date() - new Date(d.date_of_birth)) / 31557600000) : null;
    await db.query(`UPDATE profiles SET full_name=?,age=?,height=?,religion=?,caste=?,star=?,raasi=?,city=?,state=?,education=?,occupation=?,annual_income=?,father_name=?,mother_name=?,about_me=?,hobbies=? WHERE user_id=?`,
      [d.full_name, age, d.height, d.religion, d.caste, d.star, d.raasi, d.city, d.state, d.education, d.occupation, d.annual_income, d.father_name, d.mother_name, d.about_me, d.hobbies, req.userId]);
    res.json({ success: true, message: 'Updated!' });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/stats', auth, async (req, res) => {
  try {
    const [[{ sent }]] = await db.query('SELECT COUNT(*) AS sent FROM interests WHERE sender_id=?', [req.userId]);
    const [[{ received }]] = await db.query('SELECT COUNT(*) AS received FROM interests WHERE receiver_id=?', [req.userId]);
    const [[{ shortlisted }]] = await db.query('SELECT COUNT(*) AS shortlisted FROM shortlist WHERE user_id=?', [req.userId]);
    res.json({ success: true, sent, received, shortlisted });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.post('/interest/send', auth, async (req, res) => {
  try {
    const { receiver_id } = req.body;
    const [ex] = await db.query('SELECT id FROM interests WHERE sender_id=? AND receiver_id=?', [req.userId, receiver_id]);
    if (ex.length) return res.json({ success: false, msg: 'Already sent' });
    await db.query('INSERT INTO interests (sender_id,receiver_id) VALUES (?,?)', [req.userId, receiver_id]);
    res.json({ success: true, msg: 'Interest sent!' });
  } catch (e) { res.json({ success: false, msg: e.message }); }
});

router.post('/interest/respond', auth, async (req, res) => {
  try {
    const { interest_id, action } = req.body;
    await db.query('UPDATE interests SET status=? WHERE id=? AND receiver_id=?', [action === 'accept' ? 'accepted' : 'rejected', interest_id, req.userId]);
    res.json({ success: true });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/interests', auth, async (req, res) => {
  try {
    const [sent] = await db.query(`SELECT i.*,p.full_name,p.age,p.city,p.occupation,p.photo,p.id AS pid FROM interests i LEFT JOIN profiles p ON p.user_id=i.receiver_id WHERE i.sender_id=? ORDER BY i.created_at DESC`, [req.userId]);
    const [received] = await db.query(`SELECT i.*,p.full_name,p.age,p.city,p.occupation,p.photo,p.id AS pid FROM interests i LEFT JOIN profiles p ON p.user_id=i.sender_id WHERE i.receiver_id=? ORDER BY i.created_at DESC`, [req.userId]);
    const map = rows => rows.map(r => ({ id: r.id, sender_id: r.sender_id, receiver_id: r.receiver_id, status: r.status, created_at: r.created_at, profile: { id: r.pid, full_name: r.full_name, age: r.age, city: r.city, occupation: r.occupation, photo: r.photo } }));
    res.json({ success: true, sent: map(sent), received: map(received) });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.post('/shortlist/toggle', auth, async (req, res) => {
  try {
    const { receiver_id } = req.body;
    const [ex] = await db.query('SELECT id FROM shortlist WHERE user_id=? AND profile_user_id=?', [req.userId, receiver_id]);
    if (ex.length) { await db.query('DELETE FROM shortlist WHERE user_id=? AND profile_user_id=?', [req.userId, receiver_id]); res.json({ success: true, status: 'removed' }); }
    else { await db.query('INSERT INTO shortlist (user_id,profile_user_id) VALUES (?,?)', [req.userId, receiver_id]); res.json({ success: true, status: 'added' }); }
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/shortlist', auth, async (req, res) => {
  try {
    const [profiles] = await db.query(`SELECT p.*,u.gender FROM shortlist s JOIN profiles p ON p.user_id=s.profile_user_id JOIN users u ON u.id=s.profile_user_id WHERE s.user_id=?`, [req.userId]);
    res.json({ success: true, profiles });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/chat/list', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT u.id AS user_id,u.name,p.photo,(SELECT message FROM messages m WHERE (m.sender_id=u.id AND m.receiver_id=?) OR (m.sender_id=? AND m.receiver_id=u.id) ORDER BY m.sent_at DESC LIMIT 1) AS last_message,(SELECT COUNT(*) FROM messages m WHERE m.sender_id=u.id AND m.receiver_id=? AND m.is_read=0) AS unread_count FROM interests i JOIN users u ON u.id=CASE WHEN i.sender_id=? THEN i.receiver_id ELSE i.sender_id END LEFT JOIN profiles p ON p.user_id=u.id WHERE (i.sender_id=? OR i.receiver_id=?) AND i.status='accepted' GROUP BY u.id`,
      [req.userId, req.userId, req.userId, req.userId, req.userId, req.userId]);
    res.json({ success: true, chats: rows });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/chat/:userId', auth, async (req, res) => {
  try {
    const [msgs] = await db.query(`SELECT * FROM messages WHERE (sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?) ORDER BY sent_at ASC LIMIT 100`, [req.userId, req.params.userId, req.params.userId, req.userId]);
    await db.query('UPDATE messages SET is_read=1 WHERE sender_id=? AND receiver_id=?', [req.params.userId, req.userId]);
    res.json({ success: true, messages: msgs });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.post('/chat/send', auth, async (req, res) => {
  try {
    const { receiver_id, message } = req.body;
    await db.query('INSERT INTO messages (sender_id,receiver_id,message) VALUES (?,?,?)', [req.userId, receiver_id, message]);
    res.json({ success: true });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/chat/poll/:userId/:lastId', auth, async (req, res) => {
  try {
    const [msgs] = await db.query(`SELECT * FROM messages WHERE ((sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?)) AND id>? ORDER BY sent_at ASC`,
      [req.userId, req.params.userId, req.params.userId, req.userId, req.params.lastId]);
    res.json({ success: true, messages: msgs });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/daily-matches', auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    let [matches] = await db.query(`SELECT p.*,u.gender FROM daily_matches dm JOIN profiles p ON p.user_id=dm.matched_user_id JOIN users u ON u.id=dm.matched_user_id WHERE dm.user_id=? AND dm.match_date=?`, [req.userId, today]);
    if (!matches.length) {
      const [me] = await db.query('SELECT gender FROM users WHERE id=?', [req.userId]);
      const opp = me[0]?.gender === 'female' ? 'male' : 'female';
      const [cands] = await db.query(`SELECT p.user_id FROM profiles p JOIN users u ON p.user_id=u.id WHERE u.gender=? AND p.user_id!=? ORDER BY RAND() LIMIT 3`, [opp, req.userId]);
      for (const c of cands) await db.query('INSERT IGNORE INTO daily_matches (user_id,matched_user_id,match_date) VALUES (?,?,?)', [req.userId, c.user_id, today]);
      [matches] = await db.query(`SELECT p.*,u.gender FROM daily_matches dm JOIN profiles p ON p.user_id=dm.matched_user_id JOIN users u ON u.id=dm.matched_user_id WHERE dm.user_id=? AND dm.match_date=?`, [req.userId, today]);
    }
    res.json({ success: true, matches: matches.map(m => ({ ...m, matchScore: Math.min(99, 60 + Math.floor(Math.random() * 38)) })) });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

router.get('/profile-strength', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM profiles WHERE user_id=?', [req.userId]);
    if (!rows.length) return res.json({ success: true, score: 0, completed: [], missing: ['Create profile first'] });
    const p = rows[0];
    const fields = [
      { name: 'Profile photo', done: p.photo && p.photo !== 'default.png', pts: 15 },
      { name: 'About me',      done: !!p.about_me,     pts: 10 },
      { name: 'Education',     done: !!p.education,    pts: 8  },
      { name: 'Occupation',    done: !!p.occupation,   pts: 8  },
      { name: 'Star',          done: !!p.star,         pts: 8  },
      { name: 'Raasi',         done: !!p.raasi,        pts: 8  },
      { name: 'Caste',         done: !!p.caste,        pts: 7  },
      { name: 'Income',        done: !!p.annual_income,pts: 7  },
      { name: 'Father name',   done: !!p.father_name,  pts: 6  },
      { name: 'Mother name',   done: !!p.mother_name,  pts: 6  },
      { name: 'Height',        done: !!p.height,       pts: 5  },
      { name: 'Hobbies',       done: !!p.hobbies,      pts: 4  },
    ];
    const total = fields.reduce((s, f) => s + f.pts, 0);
    const earned = fields.filter(f => f.done).reduce((s, f) => s + f.pts, 0);
    res.json({ success: true, score: Math.round((earned / total) * 100), completed: fields.filter(f => f.done).map(f => f.name), missing: fields.filter(f => !f.done).map(f => `${f.name} (+${f.pts} pts)`) });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

module.exports = router;