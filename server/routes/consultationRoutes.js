import express from 'express';
import { createConsultation, getConsultations } from '../controllers/consultationController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.get('/', protect, getConsultations);
router.post('/', protect, authorize('medecin'), createConsultation);
export default router;