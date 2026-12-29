import {
  createAppointment,
  getAppointmentById,
  listAppointments,
} from '../models/appointmentModel.js';

export function getAppointments(req, res) {
  const data = listAppointments();
  res.json({ success: true, count: data.length, data });
}

export function getAppointment(req, res) {
  const appointment = getAppointmentById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: 'Appointment not found.' });
  }
  return res.json({ success: true, data: appointment });
}

export function addAppointment(req, res, next) {
  try {
    const appointment = createAppointment(req.body);
    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}
