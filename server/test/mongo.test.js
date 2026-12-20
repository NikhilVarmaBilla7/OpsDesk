import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { getIncidentModel } from '../src/incident.model.js';
import { createMongoRepository } from '../src/incident.repository.js';
import { createApp } from '../src/app.js';

test('MongoDB-backed API persists, updates and deletes records', {skip: !process.env.MONGO_TEST_URI}, async () => {
  // Dedicated, randomly named test database; never deletes the application database.
  const connection = await mongoose.createConnection(process.env.MONGO_TEST_URI, {
    dbName: 'opsdesk_test_' + process.pid + '_' + Date.now(), serverSelectionTimeoutMS: 5000
  }).asPromise();
  let server;
  try {
    const Incident = getIncidentModel(connection);
    server = createApp(createMongoRepository(Incident)).listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api/incidents`;
    const sample = { title: 'Test connection failure', service: 'Database', severity: 'Critical', status: 'Open', description: 'Integration test', owner: '' };
    const send = (url, method, data) => fetch(url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const created = await send(base,'POST',sample);
    assert.equal(created.status,201);
    const incident = await created.json();
    assert.equal((await Incident.findById(incident._id)).status,'Open');
    assert.ok(incident.createdAt);
    const list = await fetch(base);
    assert.equal((await list.json()).length,1);
    const update = await send(base+'/'+incident._id,'PUT',{...sample,status:'Resolved'});
    assert.equal(update.status,200);
    assert.equal((await Incident.findById(incident._id)).status,'Resolved');
    const invalid = await send(base+'/'+incident._id,'PUT',{...sample,status:'Invalid'});
    assert.equal(invalid.status,400);
    assert.equal((await Incident.findById(incident._id)).status,'Resolved');
    assert.equal((await send(base+'/'+incident._id,'DELETE')).status,204);
    assert.equal(await Incident.countDocuments(),0);
  } finally {
    if(server) await new Promise(resolve => server.close(resolve));
    await connection.dropDatabase();
    await connection.close();
  }
});

test('Mongoose schema enforces required strings, enums and field limits without a DB connection', async () => {
  const Incident = getIncidentModel();
  const invalid = new Incident({title:'x',service:'',severity:'Urgent',status:'Pending',description:'x'.repeat(1001)});
  await assert.rejects(invalid.validate(), error => {
    for (const field of ['title','service','severity','status','description']) assert.ok(error.errors[field]);
    return true;
  });
  const valid = new Incident({title:'Valid API incident',service:'API',severity:'High',status:'Open'});
  await valid.validate();
  assert.equal(valid.owner,'');
  assert.equal(valid.description,'');
  assert.ok(valid._id);
});
