import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB, { ensureDB, getDbStatus } from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';
import userRouter from './routes/userRoute.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import orderRouter from './routes/orderRoute.js';
import addressRouter from './routes/addressRoute.js';

// App Config
const app = express();
const port = process.env.PORT || 4000;
connectDB()
connectCloudinary();

// Middlewares
app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
    res.send('API WORKING');
});

// Deployment check: is the database connected and are the required settings present?
// Shows only yes/no for each setting - never the values. If the database is down it tries to
// connect again and reports why it failed (with any username/password removed).
const REQUIRED_ENV = ['MONGODB_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'CLOUDINARY_NAME', 'CLOUDINARY_API_KEY',
    'CLOUDINARY_SECRET_KEY', 'STRIPE_SECRET_KEY', 'RAZORPAY_KEY_ID', 'RAZORPAY_SECRET_KEY'];
app.get('/api/health', async (req, res) => {
    try { await ensureDB(); } catch { /* reported below */ }
    const settings = Object.fromEntries(REQUIRED_ENV.map(key => [key, Boolean(process.env[key])]));
    const db = getDbStatus();
    const ok = db.state === 'connected' && Object.values(settings).every(Boolean);
    res.status(ok ? 200 : 503).json({
        ok,
        database: db.state,
        databaseHost: db.host,
        ...(db.state !== 'connected' && db.lastError ? { databaseError: db.lastError } : {}),
        settings,
    });
});

// Every API route below needs the database: make sure it's connected first
// (on Vercel the connection can be cold or dropped between requests).
app.use('/api', async (req, res, next) => {
    try {
        await ensureDB();
        next();
    } catch (error) {
        res.status(503).json({ success: false, message: 'Database unavailable. Please try again in a moment.' });
    }
});

// API Endpoints
app.use('/api/user', userRouter)
app.use('/api/product', productRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)
app.use('/api/users', addressRouter) // New address routes

app.listen(port, () => console.log(`Server is running on port ${port}`));

export default app;
