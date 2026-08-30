const express = require('express');
const { isFallback } = require('../config/db');
const inMemoryStore = require('../models/inMemoryStore');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  try {
    let items = [];
    if (isFallback()) {
      items = inMemoryStore.notifications
        .filter(n => String(n.owner) === String(req.user._id))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      items = await Notification.find({ owner: req.user._id }).sort({ createdAt: -1 });
    }
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/:id/read', async (req, res) => {
  try {
    if (isFallback()) {
      const found = inMemoryStore.notifications.find(n => String(n._id) === String(req.params.id) && String(n.owner) === String(req.user._id));
      if (found) found.isRead = true;
      return res.status(200).json({ success: true, data: found });
    }

    const found = await Notification.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { isRead: true },
      { new: true }
    );
    return res.status(200).json({ success: true, data: found });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;

