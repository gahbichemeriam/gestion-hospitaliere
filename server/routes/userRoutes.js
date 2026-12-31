import express from 'express';
import { getUsers, getMedecins, createMedecin, deleteUser } from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();
router.get('/', protect, authorize('admin'), getUsers);
router.get('/medecins', protect, getMedecins);
router.post('/medecins', protect, authorize('admin'), createMedecin);
router.delete('/:id', protect, authorize('admin'), deleteUser);
export default router;