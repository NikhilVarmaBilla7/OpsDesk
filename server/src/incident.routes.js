import { Router } from 'express';
import { isObjectId, validateIncident } from './validation.js';

export function createIncidentRouter(repository) {
  const router = Router();
  const notFound = (res) => res.status(404).json({ message: 'Incident not found.' });

  router.param('id', (req, res, next, id) => {
    if (!isObjectId(id)) return res.status(400).json({ message: 'Invalid incident ID.' });
    next();
  });
  function validate(req, res, next) {
    const { data, errors } = validateIncident(req.body);
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });
    }
    req.incidentData = data;
    next();
  }

  router.get('/', async (_req, res) => res.json(await repository.list()));
  router.get('/:id', async (req, res) => {
    const incident = await repository.get(req.params.id);
    return incident ? res.json(incident) : notFound(res);
  });
  router.post('/', validate, async (req, res) => {
    const incident = await repository.create(req.incidentData);
    res.status(201).json(incident);
  });
  router.put('/:id', validate, async (req, res) => {
    const incident = await repository.update(req.params.id, req.incidentData);
    return incident ? res.json(incident) : notFound(res);
  });
  router.delete('/:id', async (req, res) => {
    const incident = await repository.remove(req.params.id);
    return incident ? res.status(204).end() : notFound(res);
  });
  return router;
}
