const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { isGuest, isAuthenticated } = require('../middleware/auth');

// ─── REGISTER PAGE ───
router.get('/register', isGuest, (req, res) => {
  res.render('auth/register', { title: 'Register - Soulmate' });
});

// ─── REGISTER POST ───
router.post('/register', isGuest, async (req, res) => {
  const { name, email, password, confirm_password, gender } = req.body;

  if (password !== confirm_password) {
    req.flash('error', 'Passwords do not match!');
    return res.redirect('/auth/register');
  }

  if (password.length < 6) {
    req.flash('error', 'Password must be at least 6 characters!');
    return res.redirect('/auth/register');
  }

  try {
    // Check if email exists
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      req.flash('error', 'Email already registered! Please login.');
      return res.redirect('/auth/register');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, gender) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, gender]
    );

    // Set session
    req.session.user = { id: result.insertId, name, email, gender };
    req.flash('success', 'Registration successful! Please complete your profile.');
    res.redirect('/profile/create');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Something went wrong. Please try again.');
    res.redirect('/auth/register');
  }
});

// ─── LOGIN PAGE ───
router.get('/login', isGuest, (req, res) => {
  res.render('auth/login', { title: 'Login - Soulmate' });
});

// ─── LOGIN POST ───
router.post('/login', isGuest, async (req, res) => {
  const { email, password } = req.body;

  try {
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      req.flash('error', 'Email not found. Please register first.');
      return res.redirect('/auth/login');
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      req.flash('error', 'Incorrect password. Please try again.');
      return res.redirect('/auth/login');
    }

    req.session.user = { id: user.id, name: user.name, email: user.email, gender: user.gender };
    req.flash('success', `Welcome back, ${user.name}!`);
    res.redirect('/profile/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Something went wrong.');
    res.redirect('/auth/login');
  }
});

// ─── LOGOUT ───
router.get('/logout', isAuthenticated, (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
