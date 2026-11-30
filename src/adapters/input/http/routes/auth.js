'use strict';
const crypto = require('crypto');
const express = require('express');
const { db } = require('../../../output/database/sqlite-connection');
const { hashPassword, verifyPassword, setSessionCookie, clearSessionCookie, rateLimit, isAdminEmail } = require('../../../../auth');
const { validateSignup, fail } = require('../../../../validate');

const router = express.Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: 'Too many attempts. Please wait a few minutes and try again.' });
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// A fixed hash so unknown emails take the same time as wrong passwords.
let dummyHash;

router.post('/signup', limiter, wrap(async (req, res) => {
  const { errors, value } = validateSignup(req.body);
  if (Object.keys(errors).length) return fail(res, errors);

  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(value.email))
    return res.status(409).json({ error: 'An account with that email already exists. Try logging in instead.' });

  const hash = await hashPassword(value.password);
  const info = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)')
    .run(value.name, value.email, hash, value.role);
  const user = { id: Number(info.lastInsertRowid), name: value.name, email: value.email, role: value.role, isAdmin: isAdminEmail(value.email) };
  setSessionCookie(req, res, user.id);
  res.status(201).json({ user });
}));

router.post('/login', limiter, wrap(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!row) {
    dummyHash = dummyHash || (await hashPassword('dormmetric-dummy'));
    await verifyPassword(password, dummyHash);
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  if (!(await verifyPassword(password, row.password_hash)))
    return res.status(401).json({ error: 'Incorrect email or password.' });

  setSessionCookie(req, res, row.id);
  res.json({ user: { id: row.id, name: row.name, email: row.email, role: row.role, isAdmin: isAdminEmail(row.email) } });
}));

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get('/me', (req, res) => res.json({ user: req.user || null }));

router.post('/forgot-password', limiter, wrap(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email) return res.status(400).json({ error: 'Please enter your email address.' });

  const row = db.prepare('SELECT id, email FROM users WHERE email = ?').get(email);
  if (!row) {
    return res.status(404).json({ error: 'No account found with that email address.' });
  }

  // Generate a 6-character uppercase demo reset code valid for 15 minutes
  const resetToken = crypto.randomBytes(3).toString('hex').toUpperCase();
  const expiresAt = Date.now() + 15 * 60 * 1000;

  db.prepare('UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?')
    .run(resetToken, expiresAt, row.id);

  console.log(`[Demo Password Reset] Email: ${row.email} | Code: ${resetToken}`);

  // Returns demoCode directly for local testing without an SMTP email server
  res.json({
    ok: true,
    message: 'Reset code generated! Use the code below to set your new password.',
    demoCode: resetToken
  });
}));

router.post('/reset-password', limiter, wrap(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!email || !code) return res.status(400).json({ error: 'Email and reset code are required.' });
  if (newPassword.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters.' });

  const row = db.prepare('SELECT id, reset_token, reset_token_expires FROM users WHERE email = ?').get(email);
  if (!row || !row.reset_token || row.reset_token !== code) {
    return res.status(400).json({ error: 'Invalid email or reset code.' });
  }
  if (Date.now() > Number(row.reset_token_expires)) {
    return res.status(400).json({ error: 'This reset code has expired. Please request a new one.' });
  }

  const newHash = await hashPassword(newPassword);
  db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?')
    .run(newHash, row.id);

  res.json({ ok: true, message: 'Password updated! You can now log in.' });
}));

module.exports = router;