import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { getIncidentModel } from './incident.model.js';
import { createMongoRepository } from './incident.repository.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/opsdesk';
const port = Number(process.env.PORT || 5000);
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const repository = createMongoRepository(getIncidentModel());
  const app = createApp(repository, {
    staticDir: fileURLToPath(new URL('../../client/dist', import.meta.url)),
    databaseReady: () => mongoose.connection.readyState === 1
  });
  const server = app.listen(port, () => console.log(`OpsDesk API: http://localhost:${port}`));
  const shutdown = () => server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('Unable to connect to MongoDB. Check MONGODB_URI and ensure MongoDB is running.', error.message);
  process.exitCode = 1;
}
