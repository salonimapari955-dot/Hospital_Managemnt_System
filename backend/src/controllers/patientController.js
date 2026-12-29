import {
  createPatient,
  getPatientById,
  listPatients,
} from '../models/patientModel.js';

export function getPatients(req, res) {
  const data = listPatients();
  res.json({ success: true, count: data.length, data });
}

export function getPatient(req, res) {
  const patient = getPatientById(req.params.id);
  if (!patient) {
    return res.status(404).json({ success: false, message: 'Patient not found.' });
  }
  return res.json({ success: true, data: patient });
}

export function addPatient(req, res, next) {
  try {
    const patient = createPatient(req.body);
    res.status(201).json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
}
