import mongoose from 'mongoose';
import { SEVERITIES, STATUSES } from './validation.js';

// The schema documents the stored shape and enforces data integrity.
const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 4, maxlength: 100 },
  service: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  severity: { type: String, required: true, enum: SEVERITIES },
  status: { type: String, required: true, enum: STATUSES },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  owner: { type: String, trim: true, maxlength: 60, default: '' }
}, { timestamps: true, versionKey: false });

incidentSchema.index({ createdAt: -1 });

export function getIncidentModel(connection = mongoose) {
  return connection.models.Incident || connection.model('Incident', incidentSchema);
}
