const express = require('express');
const Note = require('../models/Note');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// List notes. ?q=search text  ?status=active|done|snoozed
router.get('/', async (req, res) => {
  try {
    const filter = { user: req.userId };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(req.query.q), 'i');
      filter.$or = [{ intent: rx }, { title: rx }, { url: rx }];
    }
    const notes = await Note.find(filter).sort({ createdAt: -1 }).limit(500);
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Notes that need a nudge: active and untouched for N days, or snooze expired.
router.get('/stale', async (req, res) => {
  try {
    const days = Math.max(1, parseInt(req.query.days, 10) || 3);
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const now = new Date();
    const notes = await Note.find({
      user: req.userId,
      $or: [
        { status: 'active', lastSeenAt: { $lt: cutoff } },
        { status: 'snoozed', snoozeUntil: { $lte: now } },
      ],
    })
      .sort({ lastSeenAt: 1 })
      .limit(20);
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { intent, url, title, favicon } = req.body;
    if (!intent || !url) return res.status(400).json({ message: 'intent and url are required' });
    const note = await Note.create({ user: req.userId, intent, url, title, favicon });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update status / snooze / intent / lastSeenAt
router.patch('/:id', async (req, res) => {
  try {
    const allowed = ['intent', 'status', 'snoozeUntil', 'lastSeenAt', 'title'];
    const update = {};
    for (const key of allowed) if (key in req.body) update[key] = req.body[key];
    if (update.status === 'active') update.snoozeUntil = null;

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      update,
      { new: true }
    );
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
