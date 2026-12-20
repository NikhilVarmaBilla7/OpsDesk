// Database operations are kept separate from HTTP request handling.
// In automated API tests this interface is replaced with an in-memory test double.
export function createMongoRepository(Incident) {
  return {
    list: () => Incident.find().sort({ createdAt: -1, _id: -1 }).lean(),
    get: (id) => Incident.findById(id).lean(),
    create: (data) => Incident.create(data),
    update: (id, data) => Incident.findByIdAndUpdate(id, data, {
      new: true, runValidators: true
    }).lean(),
    remove: (id) => Incident.findByIdAndDelete(id).lean(),
  };
}
