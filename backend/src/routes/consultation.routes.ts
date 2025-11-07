import { Router } from 'express';
import { 
  startConsultation, 
  endConsultation,
  addChatMessage 
} from '../controllers/consultation.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/:id/start', authenticate, startConsultation);
router.post('/:id/end', authenticate, endConsultation);
router.post('/:id/chat', authenticate, addChatMessage);

export default router;
