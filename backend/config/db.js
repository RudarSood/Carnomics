const mongoose = require('mongoose');
const dns = require('dns');

// Force Google DNS — fixes "querySrv ECONNREFUSED" on networks that block SRV lookups
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

// Fix: Node 17+ / OpenSSL 3 causes "SSL alert number 80" with Atlas.
// Setting this allows the TLS handshake to complete in development.
if (process.env.NODE_ENV !== 'production') {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000,
            socketTimeoutMS: 45000,
            tls: true,
            tlsAllowInvalidCertificates: process.env.NODE_ENV !== 'production',
            family: 4,  // Force IPv4 — avoids IPv6 TLS issues on Windows
        });
        console.log(`\x1b[32m%s\x1b[0m`, `✓ MongoDB Connected: ${conn.connection.host}`);
        if (process.env.MONGO_URI && process.env.MONGO_URI.includes('mongodb+srv')) {
            console.log(`\x1b[36m%s\x1b[0m`, `✓ Status: Connected to MongoDB Atlas (Cloud)`);
        } else {
            console.log(`\x1b[33m%s\x1b[0m`, `✓ Status: Connected to Local MongoDB`);
        }
    } catch (error) {
        console.error(`\x1b[31m%s\x1b[0m`, `✗ MongoDB Error: ${error.message}`);
        console.log(`\x1b[35m%s\x1b[0m`, `  → Set MONGO_URI in backend/.env with your Atlas password`);
        console.log(`\x1b[33m%s\x1b[0m`, `  → Server running but DB features disabled until connected`);
        // No process.exit — server stays alive
    }
};

module.exports = connectDB;
