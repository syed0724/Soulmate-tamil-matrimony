const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
require('dotenv').config();

const app = express();

// ─── VIEW ENGINE ───
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─── MIDDLEWARE ───
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── SESSION ───
app.use(session({
  secret: process.env.SESSION_SECRET || 'soulmate_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// ─── FLASH MESSAGES ───
app.use(flash());

// ─── GLOBAL VARIABLES ───
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.user = req.session.user || null;
  next();
});

// ─── ROUTES ───
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const homeRoutes = require('./routes/home');
const interestRoutes = require('./routes/interest');
const chatRoutes = require('./routes/chat');
const { router: featuresRoutes } = require('./routes/features');

// ✅ MOBILE API
const mobileApi = require('./routes/mobile-api');

app.use('/', homeRoutes);
app.use('/auth', authRoutes);
app.use('/profile', profileRoutes);
app.use('/interest', interestRoutes);
app.use('/chat', chatRoutes);
app.use('/features', featuresRoutes);

// ✅ MOBILE API ROUTE
app.use('/api/mobile', mobileApi);

// ─── 404 ───
app.use((req, res) => {
  res.status(404).render('404', { title: '404 - Page Not Found' });
});

// ─── START SERVER ───
const PORT = process.env.PORT || 3000;

// 🔥 IMPORTANT FIX HERE
app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n🌸 Soulmate Matrimony running on network!`);
  console.log(`👉 Open in browser: http://10.176.243.61:${PORT}`);
  console.log(`👉 Also works on: http://localhost:${PORT}`);
  console.log(`Press CTRL+C to stop\n`);
});