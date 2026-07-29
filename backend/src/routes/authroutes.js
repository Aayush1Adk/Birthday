import { Router } from 'express';
import { verifyCredentials } from '../controller/authController.js';

const router = Router();

router.post('/verify', verifyCredentials);

export default router;