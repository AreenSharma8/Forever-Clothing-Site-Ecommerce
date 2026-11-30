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

// Connects mongoose (or a separate connection when `createConnection` is true) with the DNS fallback.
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

const connectDB = async () => {

    mongoose.connection.on('connected', () => {
        console.log('MongoDB connected')
    })
    mongoose.connection.on('error', (error) => {
        console.error('MongoDB connection error:', error.message)
    })

    if (!process.env.MONGODB_URI) {
        console.error('MONGODB_URI is not set - the API cannot reach the database.')
        return
    }

    try {
        // dbName works with any URI form (with or without a trailing "/" or "?retryWrites=..." options).
        await connectWithDnsFallback(process.env.MONGODB_URI)
    } catch (error) {
        // Log instead of crashing the whole server (on Vercel a crash turns every request into a 500).
        console.error('Could not connect to MongoDB:', error.message)
    }

};

export default connectDB;
