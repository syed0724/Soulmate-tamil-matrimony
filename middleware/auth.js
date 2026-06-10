// Protect routes that require login
function isAuthenticated(req, res, next) {
  if (req.session.user) {
    return next();
  }
  req.flash('error', 'Please login to access this page.');
  res.redirect('/auth/login');
}

// Redirect if already logged in
function isGuest(req, res, next) {
  if (!req.session.user) {
    return next();
  }
  res.redirect('/profile/dashboard');
}

module.exports = { isAuthenticated, isGuest };
