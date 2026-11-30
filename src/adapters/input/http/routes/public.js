'use strict';
const express = require('express');
const { db } = require('../../../output/database/sqlite-connection');
const { rateLimit, requireAuth } = require('../../../../auth');
const { getPublishedDorms, getDormDetails, getMarketAnalytics } = require('../../../../infrastructure/container');
const { deleteUpload } = require('../../../../images');
const { isInt } = require('../../../../validate');

const router = express.Router();
const viewLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 300 });

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.get('/dorms', (_req, res) => res.json({ dorms: getPublishedDorms.execute() }));

router.get('/dorms/:id', (req, res) => {
  const dorm = isInt(req.params.id) ? getDormDetails.execute(Number(req.params.id)) : null;
  if (!dorm) return res.status(404).json({ error: 'Dorm not found.' });
  res.json({ dorm });
});

// Admin moderation: delete any dorm listing
router.delete('/dorms/:id', requireAuth, (req, res) => {
  if (!req.user.isAdmin) return res.status(403).json({ error: 'Admin access required.' });
  const row = isInt(req.params.id) ? require('../../../output/database/sqlite-connection').db.prepare('SELECT id, image FROM dorms WHERE id = ?').get(Number(req.params.id)) : null;
  if (!row) return res.status(404).json({ error: 'Dorm not found.' });
  db.prepare('DELETE FROM dorms WHERE id = ?').run(row.id);
  deleteUpload(row.image);
  res.json({ ok: true });
});

// Counts a "details opened" view so owners can see interest in their listing.
router.post('/dorms/:id/view', viewLimiter, (req, res) => {
  if (isInt(req.params.id))
    db.prepare('UPDATE dorms SET views = views + 1 WHERE id = ? AND is_published = 1').run(Number(req.params.id));
  res.json({ ok: true });
});

router.get('/analytics', (_req, res) => res.json(getMarketAnalytics.execute()));

module.exports = router;