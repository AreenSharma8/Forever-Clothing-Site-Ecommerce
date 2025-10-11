import express from "express";
import { 
    loginUser, 
    registerUser, 
    adminlogin,
    updateProfile,
    updatePassword 
} from "../controllers/userController.js";
import auth from '../middleware/auth.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post('/admin', adminlogin);

// Protected routes - require authentication
userRouter.get('/profile', auth, (req, res) => {
    // Return the authenticated user's profile
    res.json({ success: true, user: req.user });
});
userRouter.put('/profile', auth, updateProfile);
userRouter.put('/password', auth, updatePassword);

export default userRouter;