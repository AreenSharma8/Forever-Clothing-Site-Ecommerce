import express from 'express';
import { addToCart, getUserCart, updateCart, setCart } from '../controllers/cartController.js';
import authUser from '../middleware/auth.js';

const cartRouter = express.Router();

cartRouter.post('/add', authUser , addToCart);
cartRouter.get('/get', authUser , getUserCart);
cartRouter.post('/update', authUser , updateCart);
cartRouter.post('/set', authUser , setCart);

export default cartRouter;