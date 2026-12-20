export const sampleIncidents = [
  { title: 'API gateway returning 502 errors', service: 'API Gateway', severity: 'Critical', status: 'Investigating', owner: 'Platform team', description: 'Intermittent bad gateway responses are affecting requests to the public API. Investigate upstream service connectivity.' },
  { title: 'Elevated database connection latency', service: 'Database', severity: 'High', status: 'Open', owner: 'Data team', description: 'Connection pool wait times increased during the morning traffic peak.' },
  { title: 'Authentication token refresh failure', service: 'Authentication', severity: 'High', status: 'Investigating', owner: 'Backend team', description: 'Some users are required to sign in again after token expiry.' },
  { title: 'Delayed background worker jobs', service: 'Job Queue', severity: 'Medium', status: 'Open', owner: '', description: 'Scheduled jobs are taking longer than expected to complete.' },
  { title: 'Object storage upload timeout', service: 'Storage', severity: 'Medium', status: 'Resolved', owner: 'Platform team', description: 'Timeouts were resolved after adjusting the request timeout configuration.' },
  { title: 'Dashboard metrics not refreshing', service: 'Monitoring', severity: 'Low', status: 'Resolved', owner: 'Frontend team', description: 'The refresh interval was restored and metrics are now updating.' }
];
