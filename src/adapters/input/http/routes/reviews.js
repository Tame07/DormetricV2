'use strict';
const express = require('express');
const { requireRole } = require('../../../../auth');
const { isInt } = require('../../../../validate');
const { listStudentInquiries, listDormReviews, submitReview } = require('../../../../infrastructure/container');
const router = express.Router();

router.get('/dorms/:id/reviews', (req, res) => {
  if (!isInt(req.params.id)) return res.status(400).json({ error: 'Invalid dormitory.' });
  res.json({ reviews: listDormReviews.execute(Number(req.params.id)) });
});

router.get('/me/inquiries', requireRole('student'), (req, res) => {
  res.json({ inquiries: listStudentInquiries.execute(req.user.id) });
});

router.post('/me/inquiries/:id/review', requireRole('student'), (req, res) => {
  if (!isInt(req.params.id)) return res.status(400).json({ error: 'Invalid inquiry.' });
  const rating = Number(req.body && req.body.rating);
  const comment = req.body && req.body.comment;
  try {
    const review = submitReview.execute(req.user.id, Number(req.params.id), rating, comment);
    res.status(201).json({ ok: true, review });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || 'Unable to submit review.' });
  }
});
module.exports = router;
