const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const User = require('../models/User');

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

// ── Google Strategy (only if credentials are configured) ──────
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
        clientID:     process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:  `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/google/callback`,
        scope: ['profile', 'email'],
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails?.[0]?.value;
            if (!email) return done(new Error('No email from Google'), null);

            let user = await User.findOne({ $or: [{ providerId: profile.id, provider: 'google' }, { email }] });
            if (user) {
                if (!user.providerId) {
                    user.provider = 'google';
                    user.providerId = profile.id;
                    if (!user.profile.avatar) user.profile.avatar = profile.photos?.[0]?.value;
                    await user.save();
                }
                return done(null, user);
            }

            user = await User.create({
                name:       profile.displayName || email.split('@')[0],
                email,
                provider:   'google',
                providerId: profile.id,
                profile: { avatar: profile.photos?.[0]?.value || '' },
            });
            return done(null, user);
        } catch (err) {
            return done(err, null);
        }
    }));
    console.log('\x1b[32m%s\x1b[0m', '✓ Google OAuth strategy registered');
} else {
    console.log('\x1b[33m%s\x1b[0m', '⚠ Google OAuth not configured (add GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET to .env)');
}

// ── Facebook Strategy (only if credentials are configured) ────
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
    passport.use(new FacebookStrategy({
        clientID:     process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL:  `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/facebook/callback`,
        profileFields: ['id', 'displayName', 'emails', 'photos'],
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails?.[0]?.value || `fb_${profile.id}@carnomics.app`;

            let user = await User.findOne({ $or: [{ providerId: profile.id, provider: 'facebook' }, { email }] });
            if (user) {
                if (!user.providerId) {
                    user.provider = 'facebook';
                    user.providerId = profile.id;
                    if (!user.profile.avatar) user.profile.avatar = profile.photos?.[0]?.value;
                    await user.save();
                }
                return done(null, user);
            }

            user = await User.create({
                name:       profile.displayName || 'Facebook User',
                email,
                provider:   'facebook',
                providerId: profile.id,
                profile: { avatar: profile.photos?.[0]?.value || '' },
            });
            return done(null, user);
        } catch (err) {
            return done(err, null);
        }
    }));
    console.log('\x1b[32m%s\x1b[0m', '✓ Facebook OAuth strategy registered');
} else {
    console.log('\x1b[33m%s\x1b[0m', '⚠ Facebook OAuth not configured (add FACEBOOK_APP_ID + FACEBOOK_APP_SECRET to .env)');
}

module.exports = passport;
