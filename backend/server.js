const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const session = require('express-session');
const fs = require('fs');
const path = require('path');
const passport = require('./config/passport');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS — allow specified origins for production security
const allowedOrigins = [
    'http://localhost:5000', 
    'http://localhost:8080', 
    'http://127.0.0.1:5500', 
    'https://carnomics.online', 
    'https://www.carnomics.online'
];
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        // Also allow domains ending in pages.dev for Cloudflare preview deployments
        if (!origin || allowedOrigins.includes(origin) || origin.endsWith('pages.dev')) {
            callback(null, true);
        } else {
            callback(null, false); // For safety, just false instead of throwing error to prevent crashes
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Session (required by Passport for OAuth state; we use session:false for JWT issuance)
app.use(session({
    secret: process.env.SESSION_SECRET || 'carnomics_session_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 5 * 60 * 1000 }, // 5-min session just for OAuth handshake
}));

// Passport
app.use(passport.initialize());
app.use(passport.session());

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({ success: true, message: 'Carnomics API is running', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/cars', require('./routes/carRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/garage', require('./routes/garageRoutes'));

// Image proxy — fetches Wikipedia images server-side to bypass ORB/CORS
app.get('/api/image-proxy', async (req, res) => {
    const imgUrl = req.query.url;
    if (!imgUrl || !imgUrl.startsWith('https://upload.wikimedia.org/')) {
        return res.status(400).json({ error: 'Invalid or disallowed URL' });
    }
    try {
        const https = require('https');
        https.get(imgUrl, { headers: { 'User-Agent': 'Carnomics/1.0' } }, (upstream) => {
            if (upstream.statusCode >= 300 && upstream.statusCode < 400 && upstream.headers.location) {
                // Follow one redirect
                https.get(upstream.headers.location, { headers: { 'User-Agent': 'Carnomics/1.0' } }, (redirected) => {
                    res.set('Content-Type', redirected.headers['content-type'] || 'image/jpeg');
                    res.set('Cache-Control', 'public, max-age=86400');
                    redirected.pipe(res);
                }).on('error', () => res.status(502).end());
                return;
            }
            if (upstream.statusCode !== 200) {
                return res.status(upstream.statusCode).end();
            }
            res.set('Content-Type', upstream.headers['content-type'] || 'image/jpeg');
            res.set('Cache-Control', 'public, max-age=86400');
            upstream.pipe(res);
        }).on('error', () => res.status(502).json({ error: 'Fetch failed' }));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Managed local car images (no external dependency)
app.get('/api/managed-car-image/:key', (req, res) => {
    const key = (req.params.key || '').toLowerCase().trim();
    const imageMap = {
        baleno: 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_Maruti_Baleno_Price_-_Images__Colours_..._carwale-1b43d8ee-f0a9-4621-b571-9b5b89a828b0.png',
        xuv700: 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_images-9b5277c1-98a7-4959-bfc1-9ebf006397b2.png',
        'nexon-ev-max': 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_nexon-ev-max-exterior-right-front-three-quarter-7-1146f8d4-c1e9-4aad-864c-66ccac811934.png',
        hycross: 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_Toyota_Innova_Hycross_Globally_Debuts_..._zigwheels-601de658-7ceb-42e0-bf26-a25b58be3f29.png',
        creta: 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_Hyundai_Creta_Price_2026_-_Variants_..._ackodrive-61070f99-63a5-4033-b553-07b8ac49f257.png',
        'zs-ev': 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_MG_ZS_EV_Price_in_India_2025_-_Electric_..._mgmotor-d310f51d-adee-4ec5-b565-18bb2fc7d445.png',
        slavia: 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_download__2_-8bf59524-f68c-47db-aa4f-8e9c6baf3fa4.png',
        'grand-vitara': 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_download__3_-9d5f15ba-b8db-46ec-9c44-a47003c1b3bf.png',
        seltos: 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_download__1_-d103cfb9-3af2-4fbd-ba75-13550604b369.png',
        city: 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_city-exterior-right-front-three-quarter-2-2ea6e502-7692-4dde-a29c-eb5cbae8f2ab.png',
        taigun: 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_Volkswagen_Taigun_Price_-_Features_..._cardekho-f297efa7-3158-459a-b75d-5e150ee6e3c6.png',
        'punch-ev': 'c__Users_RUDAR_AppData_Roaming_Cursor_User_workspaceStorage_f2f5104888e234b5b9bbc64fa5f90dd1_images_TATA_Punch_EV_Car_at___999000_TATA_..._indiamart-ae2cfaf4-8334-4ff5-a3bd-a72b917c7c37.png',
    };

    const fileName = imageMap[key];
    const baseDir = path.resolve('C:/Users/RUDAR/.cursor/projects/c-Users-RUDAR-Desktop-Carnomics-backend/assets');
    const filePath = fileName ? path.join(baseDir, fileName) : '';

    if (filePath && fs.existsSync(filePath)) {
        return res.sendFile(filePath);
    }

    const label = key || 'car';
    res.set('Content-Type', 'image/svg+xml; charset=utf-8');
    return res.status(200).send(
        `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
            <rect width="640" height="360" fill="#131722"/>
            <text x="320" y="170" text-anchor="middle" font-family="Arial,sans-serif" font-size="52" fill="#4f8bff">🚗</text>
            <text x="320" y="220" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" fill="#c8d2ff">${label}</text>
        </svg>`
    );
});

// Serve frontend static files
app.use(express.static('../frontend'));

// 404 handler for undefined routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`\x1b[32m%s\x1b[0m`, `✓ Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    console.log(`\x1b[36m%s\x1b[0m`, `✓ Health check: http://localhost:${PORT}/api/health`);
});

