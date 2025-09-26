import express from 'express';
import auth from '../middleware/auth.js';
import { sendRequest, respondRequest, getRequestsForUser } from '../controllers/barterController.js';

const router = express.Router();

router.post('/send', auth, sendRequest);           // /api/barter/send
router.post('/respond/:id', auth, respondRequest); // /api/barter/respond/:id
router.get('/requests', auth, getRequestsForUser); // /api/barter/requests

export default router;
