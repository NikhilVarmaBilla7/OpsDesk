export const severities = ['Critical', 'High', 'Medium', 'Low'];
export const statuses = ['Open', 'Investigating', 'Resolved'];
export const blankIncident = { title: '', service: '', description: '', owner: '', severity: 'Medium', status: 'Open' };

// Numeric priority used to sort incidents by severity (Critical first).
export const severityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };

export function sortIncidents(incidents, sortBy = 'newest') {
  const sorted = [...incidents];
  if (sortBy === 'severity') {
    sorted.sort((a, b) => {
      const aOrder = severityOrder[a.severity] ?? 99;
      const bOrder = severityOrder[b.severity] ?? 99;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return sorted;
  }
  return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function summarize(incidents) {
  return {
    total: incidents.length,
    active: incidents.filter(i => i.status !== 'Resolved').length,
    critical: incidents.filter(i => i.severity === 'Critical' && i.status !== 'Resolved').length,
    resolved: incidents.filter(i => i.status === 'Resolved').length
  };
}

export function filterIncidents(incidents, { query = '', status = 'All', severity = 'All' } = {}) {
  const search = query.trim().toLowerCase();
  return incidents.filter(i =>
    (status === 'All' || (status === 'Active' ? i.status !== 'Resolved' : i.status === status)) &&
    (severity === 'All' || severity === i.severity) &&
    (!search || [i.title, i.service, i.owner, i.description].some(s => (s || '').toLowerCase().includes(search)))
  );
}
