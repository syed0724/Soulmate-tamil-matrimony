const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');

// ── CHAT LIST (all conversations) ──
router.get('/', isAuthenticated, async (req, res) => {
  const userId = req.session.user.id;
  try {
    // Get all users who have accepted interest with current user (both directions)
    const [conversations] = await db.query(`
      SELECT DISTINCT
        p.id as profile_id,
        p.full_name, p.photo, p.occupation, p.city,
        u.id as other_user_id,
        (SELECT m.message FROM messages m
         WHERE (m.sender_id = ? AND m.receiver_id = u.id)
            OR (m.sender_id = u.id AND m.receiver_id = ?)
         ORDER BY m.sent_at DESC LIMIT 1) as last_message,
        (SELECT m.sent_at FROM messages m
         WHERE (m.sender_id = ? AND m.receiver_id = u.id)
            OR (m.sender_id = u.id AND m.receiver_id = ?)
         ORDER BY m.sent_at DESC LIMIT 1) as last_time,
        (SELECT COUNT(*) FROM messages m
         WHERE m.sender_id = u.id AND m.receiver_id = ? AND m.is_read = FALSE) as unread_count
      FROM interests i
      JOIN users u ON (
        CASE WHEN i.sender_id = ? THEN u.id = i.receiver_id
             ELSE u.id = i.sender_id END
      )
      JOIN profiles p ON p.user_id = u.id
      WHERE (i.sender_id = ? OR i.receiver_id = ?)
        AND i.status = 'accepted'
      ORDER BY last_time DESC
    `, [userId, userId, userId, userId, userId, userId, userId, userId]);

    res.render('chat/list', {
      title: 'My Chats - Soulmate',
      conversations
    });
  } catch (err) {
    console.error(err);
    res.redirect('/profile/dashboard');
  }
});

// ── OPEN CHAT WITH A USER ──
router.get('/:userId', isAuthenticated, async (req, res) => {
  const myId = req.session.user.id;
  const otherId = parseInt(req.params.userId);

  try {
    // Check if they have accepted interest
    const [check] = await db.query(`
      SELECT id FROM interests
      WHERE ((sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?))
      AND status='accepted'
    `, [myId, otherId, otherId, myId]);

    if (check.length === 0) {
      req.flash('error', 'You can only chat with accepted matches.');
      return res.redirect('/chat');
    }

    // Get other user's profile
    const [profiles] = await db.query(
      'SELECT p.*, u.name FROM profiles p JOIN users u ON p.user_id=u.id WHERE p.user_id=?',
      [otherId]
    );
    if (profiles.length === 0) return res.redirect('/chat');

    // Get messages
    const [msgs] = await db.query(`
      SELECT m.*, u.name as sender_name
      FROM messages m JOIN users u ON m.sender_id = u.id
      WHERE (m.sender_id=? AND m.receiver_id=?)
         OR (m.sender_id=? AND m.receiver_id=?)
      ORDER BY m.sent_at ASC
    `, [myId, otherId, otherId, myId]);

    // Mark messages as read
    await db.query(
      'UPDATE messages SET is_read=TRUE WHERE sender_id=? AND receiver_id=?',
      [otherId, myId]
    );

    res.render('chat/conversation', {
      title: `Chat with ${profiles[0].full_name} - Soulmate`,
      otherProfile: profiles[0],
      messages: msgs,
      myId
    });
  } catch (err) {
    console.error(err);
    res.redirect('/chat');
  }
});

// ── SEND MESSAGE ──
router.post('/send', isAuthenticated, async (req, res) => {
  const { receiver_id, message } = req.body;
  const sender_id = req.session.user.id;

  if (!message || !message.trim()) {
    return res.json({ success: false, msg: 'Message cannot be empty' });
  }

  try {
    // Check accepted interest
    const [check] = await db.query(`
      SELECT id FROM interests
      WHERE ((sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?))
      AND status='accepted'
    `, [sender_id, receiver_id, receiver_id, sender_id]);

    if (check.length === 0) {
      return res.json({ success: false, msg: 'Not connected' });
    }

    const [result] = await db.query(
      'INSERT INTO messages (sender_id, receiver_id, message) VALUES (?,?,?)',
      [sender_id, receiver_id, message.trim()]
    );

    // Create notification
    await db.query(
      'INSERT INTO notifications (user_id, type, message, from_user_id) VALUES (?,?,?,?)',
      [receiver_id, 'new_message', 'You have a new message', sender_id]
    );

    res.json({
      success: true,
      message: {
        id: result.insertId,
        message: message.trim(),
        sender_id,
        sent_at: new Date().toISOString(),
        sender_name: req.session.user.name
      }
    });
  } catch (err) {
    console.error(err);
    res.json({ success: false, msg: 'Failed to send' });
  }
});

// ── POLL NEW MESSAGES (for auto-refresh) ──
router.get('/poll/:otherId/:lastId', isAuthenticated, async (req, res) => {
  const myId = req.session.user.id;
  const { otherId, lastId } = req.params;
  try {
    const [msgs] = await db.query(`
      SELECT m.*, u.name as sender_name FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE ((m.sender_id=? AND m.receiver_id=?) OR (m.sender_id=? AND m.receiver_id=?))
        AND m.id > ?
      ORDER BY m.sent_at ASC
    `, [myId, otherId, otherId, myId, lastId]);
    if (msgs.length > 0) {
      await db.query('UPDATE messages SET is_read=TRUE WHERE sender_id=? AND receiver_id=?', [otherId, myId]);
    }
    res.json({ messages: msgs });
  } catch(err) { res.json({ messages: [] }); }
});

// ── UNREAD COUNT (for navbar badge) ──
router.get('/unread/count', isAuthenticated, async (req, res) => {
  const [rows] = await db.query(
    'SELECT COUNT(*) as count FROM messages WHERE receiver_id=? AND is_read=FALSE',
    [req.session.user.id]
  );
  res.json({ count: rows[0].count });
});

module.exports = router;
