const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');

const router = express.Router();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5000';

// Generate JWT and redirect to frontend
function issueTokenAndRedirect(req, res) {
    const user = req.user;
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    const userPayload = encodeURIComponent(JSON.stringify({
        _id: user._id,
        name: user.name,
        email: user.email,
        profile: user.profile
    }));
    res.redirect(`${FRONTEND_URL}/index.html?token=${token}&user=${userPayload}`);
}

// ── Google ────────────────────────────────────────────────────
router.get('/google', (req, res, next) => {
    if (!process.env.GOOGLE_CLIENT_ID) {
        return res.redirect(`${FRONTEND_URL}/index.html?oauth_error=google_not_configured`);
    }
    passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
    passport.authenticate('google', {
        session: false,
        failureRedirect: `${FRONTEND_URL}/index.html?oauth_error=google_failed`
    })(req, res, next);
}, issueTokenAndRedirect);

// ── Facebook ──────────────────────────────────────────────────
router.get('/facebook', (req, res, next) => {
    if (!process.env.FACEBOOK_APP_ID) {
        return res.redirect(`${FRONTEND_URL}/index.html?oauth_error=facebook_not_configured`);
    }
    passport.authenticate('facebook', { scope: ['email', 'public_profile'] })(req, res, next);
});

router.get('/facebook/callback', (req, res, next) => {
    passport.authenticate('facebook', {
        session: false,
        failureRedirect: `${FRONTEND_URL}/index.html?oauth_error=facebook_failed`
    })(req, res, next);
}, issueTokenAndRedirect);

module.exports = router;
