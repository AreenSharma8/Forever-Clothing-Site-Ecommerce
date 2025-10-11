import express from 'express';
import { addAddress, getAddresses, updateAddress, deleteAddress } from '../controllers/userController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get all addresses for a user
router.get('/addresses', getAddresses);

// Add a new address
router.post('/address', addAddress);

// Update an address
router.put('/address/:addressId', updateAddress);

// Delete an address
router.delete('/address/:addressId', deleteAddress);

export default router;