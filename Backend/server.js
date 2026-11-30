import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import connectDB from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';
import userRouter from './routes/userRoute.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import orderRouter from './routes/orderRoute.js';

// App Config
const app = express();
const port = process.env.PORT || 4000;
connectDB()
connectCloudinary();

// Middlewares
app.use(express.json());
app.use(cors());

import addressRouter from './routes/addressRoute.js';

// API Endpoints
app.use('/api/user', userRouter)
app.use('/api/product', productRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)
app.use('/api/users', addressRouter) // New address routes

app.get('/', (req, res) => {
    res.send('API WORKING');
});

// Deployment check: is the database connected and are the required settings present?
// Shows only yes/no for each setting - never the values.
const REQUIRED_ENV = ['MONGODB_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'CLOUDINARY_NAME', 'CLOUDINARY_API_KEY',
    'CLOUDINARY_SECRET_KEY', 'STRIPE_SECRET_KEY', 'RAZORPAY_KEY_ID', 'RAZORPAY_SECRET_KEY'];
app.get('/api/health', (req, res) => {
    const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    const settings = Object.fromEntries(REQUIRED_ENV.map(key => [key, Boolean(process.env[key])]));
    const database = dbStates[mongoose.connection.readyState] || 'unknown';
    const ok = database === 'connected' && Object.values(settings).every(Boolean);
    res.status(ok ? 200 : 503).json({ ok, database, settings });
});

app.listen(port, () => console.log(`Server is running on port ${port}`));

export default app;
