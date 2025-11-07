import { Router } from 'express';
import { 
  createAppointment, 
  getAppointment, 
  payForAppointment,
  verifyPayment,
  getMyAppointments 
} from '../controllers/appointment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate, createAppointment);
router.get('/my', authenticate, getMyAppointments);
router.get('/:id', authenticate, getAppointment);
router.post('/:id/pay', authenticate, payForAppointment);
router.post('/:id/verify', authenticate, verifyPayment);

export default router;
