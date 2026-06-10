const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');

// Send Interest
router.post('/send', isAuthenticated, async (req, res) => {
  const { receiver_id, message } = req.body;
  const sender_id = req.session.user.id;

  if (sender_id == receiver_id) {
    return res.json({ success: false, msg: 'Cannot send interest to yourself' });
  }

  try {
    const [existing] = await db.query(
      'SELECT id FROM interests WHERE sender_id=? AND receiver_id=?',
      [sender_id, receiver_id]
    );

    if (existing.length > 0) {
      return res.json({ success: false, msg: 'Interest already sent' });
    }

    await db.query(
      'INSERT INTO interests (sender_id, receiver_id, message) VALUES (?,?,?)',
      [sender_id, receiver_id, message || '']
    );

    res.json({ success: true, msg: 'Interest sent successfully!' });
  } catch (err) {
    console.error(err);
    res.json({ success: false, msg: 'Failed to send interest' });
  }
});

// Accept/Reject Interest
router.post('/respond', isAuthenticated, async (req, res) => {
  const { interest_id, action } = req.body;
  const status = action === 'accept' ? 'accepted' : 'rejected';

  try {
    await db.query(
      'UPDATE interests SET status=? WHERE id=? AND receiver_id=?',
      [status, interest_id, req.session.user.id]
    );
    req.flash('success', `Interest ${status}!`);
    res.redirect('/profile/interests');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update interest.');
    res.redirect('/profile/interests');
  }
});

module.exports = router;
