import express from 'express';
import { createRendezVous, getRendezVous, updateStatut, deleteRendezVous } from '../controllers/rendezVousController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.get('/', protect, getRendezVous);
router.post('/', protect, authorize('patient'), createRendezVous);
router.patch('/:id/statut', protect, updateStatut);
router.delete('/:id', protect, authorize('admin'), deleteRendezVous);
export default router;