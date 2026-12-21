import { Router } from 'express';
import { study } from '../controllers/studyController.js';

const router = Router();
router.post('/explain', study('explain'));
router.post('/quiz', study('quiz'));
export default router;
