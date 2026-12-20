import mongoose from 'mongoose';
import { getIncidentModel } from './incident.model.js';
import { sampleIncidents } from './sample-data.js';
try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/opsdesk', { serverSelectionTimeoutMS: 5000 });
  const Incident = getIncidentModel();
  if (await Incident.countDocuments()) console.log('Seed skipped: database already contains incidents.');
  else {
    await Incident.insertMany(sampleIncidents);
    console.log('Added six illustrative incidents.');
  }
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
