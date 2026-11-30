import dns from "dns";
import mongoose from "mongoose";

export const DB_NAME = 'e-commerce';

// Atlas "mongodb+srv://" addresses need a DNS SRV lookup. Some networks/PCs (e.g. Windows with a
// local DNS proxy) refuse those lookups -> "querySrv ECONNREFUSED". When that happens we retry once
// using public DNS servers. On Vercel the first attempt normally succeeds, so nothing changes there.
const SRV_DNS_ERRORS = ['ECONNREFUSED', 'ETIMEOUT', 'ESERVFAIL', 'ENOTFOUND'];
const PUBLIC_DNS = ['8.8.8.8', '1.1.1.1'];

const isSrvLookupError = (error) =>
    /querySrv/i.test(error?.message || '') && SRV_DNS_ERRORS.some(code => (error.code || error.message || '').includes(code));

// Removes any "user:password@" from text before it is logged or shown.
export const redact = (text = '') => String(text).replace(/(mongodb(?:\+srv)?:\/\/)[^@\s/]*@/gi, '$1<credentials>@');

// Connects mongoose with the DNS fallback.
export const connectWithDnsFallback = async (uri, options = {}) => {
    const opts = { dbName: DB_NAME, serverSelectionTimeoutMS: 8000, ...options };
    try {
        return await mongoose.connect(uri, opts);
    } catch (error) {
        if (!uri.startsWith('mongodb+srv://') || !isSrvLookupError(error)) throw error;
        console.warn(`DNS lookup for MongoDB failed (${error.code || 'querySrv'}); retrying with public DNS servers.`);
        dns.setServers(PUBLIC_DNS);
        return await mongoose.connect(uri, opts);
    }
};

// Shared connection state, so serverless requests reuse one connection attempt.
let pending = null;
let lastError = null;
let listenersAdded = false;

export const getDbStatus = () => ({
    state: ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] || 'unknown',
    lastError,
    // Host only (never credentials), so you can check MONGODB_URI points at the right cluster.
    host: (() => {
        const match = (process.env.MONGODB_URI || '').match(/@([^/?]+)/);
        return match ? match[1] : null;
    })(),
});

// Connects if not connected yet (or the connection dropped). Safe to call on every request.
export const ensureDB = async () => {
    if (mongoose.connection.readyState === 1) return;
    if (!process.env.MONGODB_URI) {
        lastError = 'MONGODB_URI is not set';
        throw new Error(lastError);
    }
    if (!pending) {
        pending = connectWithDnsFallback(process.env.MONGODB_URI)
            .then((conn) => { lastError = null; return conn; })
            .catch((error) => {
                lastError = redact(error.message);
                // Clean up so the next request can try again.
                mongoose.disconnect().catch(() => {});
                throw error;
            })
            .finally(() => { pending = null; });
    }
    await pending;
};

const connectDB = async () => {
    if (!listenersAdded) {
        listenersAdded = true;
        mongoose.connection.on('connected', () => console.log('MongoDB connected'));
        mongoose.connection.on('error', (error) => console.error('MongoDB connection error:', redact(error.message)));
    }
    try {
        await ensureDB();
    } catch (error) {
        // Log instead of crashing the whole server (on Vercel a crash turns every request into a 500).
        console.error('Could not connect to MongoDB:', redact(error.message));
    }
};

export default connectDB;
