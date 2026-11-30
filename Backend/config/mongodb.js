import mongoose from "mongoose";

export const DB_NAME = 'e-commerce';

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
        await mongoose.connect(process.env.MONGODB_URI, { dbName: DB_NAME, serverSelectionTimeoutMS: 8000 })
    } catch (error) {
        // Log instead of crashing the whole server (on Vercel a crash turns every request into a 500).
        console.error('Could not connect to MongoDB:', error.message)
    }

};

export default connectDB;
