import express from 'express';
import { getMyProfile, saveMyProfile } from '../controllers/profileController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.get('/me', protect, getMyProfile);
router.put('/me', protect, saveMyProfile);
export default router;