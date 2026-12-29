import { Router } from 'express';
import {
  addAppointment,
  getAppointment,
  getAppointments,
} from '../controllers/appointmentController.js';

const router = Router();

router.get('/', getAppointments);
router.get('/:id', getAppointment);
router.post('/', addAppointment);

export default router;
