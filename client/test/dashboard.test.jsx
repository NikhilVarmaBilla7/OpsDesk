import React from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';
import { api } from '../src/api.js';
import { sortIncidents } from '../src/incident-utils.js';

vi.mock('../src/api.js', () => ({ api: {
  list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn()
}}));

const critical = {
  _id: 'a'.repeat(24), title: 'Gateway request failures', service: 'API Gateway',
  severity: 'Critical', status: 'Open', owner: 'Platform team',
  description: '502 errors', createdAt: '2026-12-19T05:30:00Z'
};
const high = {
  _id: 'b'.repeat(24), title: 'Database latency', service: 'Database',
  severity: 'High', status: 'Open', owner: 'Data team',
  description: 'Slow queries', createdAt: '2026-12-18T05:30:00Z'
};
const medium = {
  _id: 'c'.repeat(24), title: 'Worker job delay', service: 'Job Queue',
  severity: 'Medium', status: 'Open', owner: '',
  description: 'Jobs taking longer', createdAt: '2026-12-17T05:30:00Z'
};
const low = {
  _id: 'd'.repeat(24), title: 'CSS typo', service: 'Frontend',
  severity: 'Low', status: 'Open', owner: 'Frontend team',
  description: 'Minor typo in banner', createdAt: '2026-12-16T05:30:00Z'
};

beforeEach(() => {
  // JSDOM does not implement native modal behavior; simulate open/close.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open',''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  vi.resetAllMocks();
  api.list.mockResolvedValue([critical, high, medium, low]);
});

afterEach(cleanup);

test('Dashboard loads data, applies search and clears filters', async () => {
  const user = userEvent.setup();
  api.list.mockResolvedValue([critical, high, medium, low]);
  render(<App />);
  await screen.findByRole('button', {name: critical.title,exact:true});
  await user.type(screen.getByRole('textbox',{name:'Search incidents'}),'not-found');
  expect(screen.getByText('No matching incidents')).toBeTruthy();
  await user.click(screen.getAllByRole('button',{name:'Clear filters'})[0]);
  expect(screen.getByRole('button',{name: critical.title,exact:true})).toBeTruthy();
  await user.selectOptions(screen.getByLabelText('Filter by severity'),'Low');
  expect(screen.getByRole('button',{name:low.title,exact:true})).toBeTruthy();
});

test('Create form submits values and adds returned incident', async () => {
  const user = userEvent.setup();
  const created = {...critical,_id:'b'.repeat(24),title:'New API issue',service:'Gateway',owner:'',severity:'Medium',description:''};
  api.create.mockResolvedValue(created);
  render(<App />);
  await screen.findByRole('button',{name:critical.title,exact:true});
  await user.click(screen.getByRole('button',{name:'Report incident'}));
  const dialog = screen.getByRole('dialog');
  await user.type(within(dialog).getByLabelText(/Incident title/),'New API issue');
  await user.type(within(dialog).getByLabelText(/Affected service/),'Gateway');
  await user.click(within(dialog).getByRole('button',{name:'Create incident'}));
  expect(await screen.findByRole('button',{name:'New API issue',exact:true})).toBeTruthy();
  expect(api.create).toHaveBeenCalledWith({title:'New API issue',service:'Gateway',severity:'Medium',status:'Open',description:'',owner:''});
});

test('Edit commits data, delete confirmation can be cancelled then accepted', async () => {
  const user = userEvent.setup();
  api.update.mockResolvedValue({...critical,status:'Resolved'});
  api.remove.mockResolvedValue(null);
  render(<App />);
  await user.click(await screen.findByRole('button',{name:critical.title,exact:true}));
  await user.selectOptions(within(screen.getByRole('dialog')).getByLabelText('Status'),'Resolved');
  await user.click(screen.getByRole('button',{name:'Save changes'}));
  await screen.findByText('Incident updated successfully.');
  expect(api.update).toHaveBeenCalledWith(critical._id,expect.objectContaining({status:'Resolved'}));
  await user.click(screen.getByRole('button',{name:'Delete '+critical.title}));
  await user.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Cancel'}));
  expect(api.remove).not.toHaveBeenCalled();
  expect(screen.getByRole('button',{name:critical.title,exact:true})).toBeTruthy();
  await user.click(screen.getByRole('button',{name:'Delete '+critical.title}));
  await user.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Delete incident'}));
  await screen.findByText('Incident deleted.');
  expect(api.remove).toHaveBeenCalledWith(critical._id);
  expect(screen.queryByRole('button',{name:critical.title,exact:true})).toBeNull();
});

test('Failed load shows error, retry recovers; rejected save retains form', async () => {
  const user = userEvent.setup();
  api.list.mockRejectedValueOnce(new Error('Unable to reach server.'));
  api.create.mockRejectedValue(Object.assign(new Error('Please correct the highlighted fields.'),{fields:{title:'Use a different title.'}}));
  render(<App />);
  await screen.findByText('Unable to reach server.');
  await user.click(screen.getByRole('button',{name:'Try again'}));
  await screen.findByRole('button',{name:critical.title,exact:true});
  await user.click(screen.getByRole('button',{name:'Report incident'}));
  const dialog = screen.getByRole('dialog');
  const title = within(dialog).getByLabelText(/Incident title/);
  await user.type(title,'New issue');
  await user.type(within(dialog).getByLabelText(/Affected service/),'Gateway');
  await user.click(within(dialog).getByRole('button',{name:'Create incident'}));
  expect(await within(dialog).findByText('Use a different title.')).toBeTruthy();
  expect(title.value).toBe('New issue');
});

test('Sorting defaults to newest first', async () => {
  const user = userEvent.setup();
  api.list.mockResolvedValue([critical, high, medium, low]);
  render(<App />);
  await screen.findByRole('button', {name: critical.title,exact:true});
  // The table should show newest first (by createdAt)
  const rows = screen.getAllByRole('row');
  const firstRowTitle = rows.slice(1)[0].querySelector('.incident-title').textContent;
  expect(firstRowTitle).toBe('Gateway request failures'); // createdAt 2026-12-19 is newest
});

test('Sorting by severity reorders incidents Critical â†’ Low', async () => {
  const user = userEvent.setup();
  api.list.mockResolvedValue([critical, high, medium, low]);
  render(<App />);
  await screen.findByRole('button', {name: critical.title,exact:true});
  // Change sort to severity
  await user.selectOptions(screen.getByLabelText('Sort by'), 'severity');
  // Wait for re-render
  await new Promise(resolve => setTimeout(resolve, 0));
  const rows = screen.getAllByRole('row');
  const titles = rows.map(r => r.querySelector('.incident-title')?.textContent).filter(Boolean);
  // Critical should come first, then High, Medium, Low
  expect(titles[0]).toBe('Gateway request failures'); // Critical
  expect(titles[1]).toBe('Database latency'); // High
  expect(titles[2]).toBe('Worker job delay'); // Medium
  expect(titles[3]).toBe('CSS typo'); // Low
});

test('Equal severity incidents maintain consistent order by createdAt descending', async () => {
  const user = userEvent.setup();
  // Two incidents with same severity (Critical) but different createdAt
  const olderCritical = {
    ...critical,
    _id: 'e'.repeat(24),
    title: 'Older Critical',
    createdAt: '2026-12-15T05:30:00Z'
  };
  api.list.mockResolvedValue([olderCritical, critical]);
  render(<App />);
  await screen.findByRole('button', {name: critical.title,exact:true});
  await user.selectOptions(screen.getByLabelText('Sort by'), 'severity');
  await new Promise(resolve => setTimeout(resolve, 0));
  const rows = screen.getAllByRole('row');
  const titles = rows.map(r => r.querySelector('.incident-title')?.textContent).filter(Boolean);
  // Both are Critical; the newer one (createdAt 2026-12-19) should appear first
  expect(titles[0]).toBe('Gateway request failures'); // 2026-12-19
  expect(titles[1]).toBe('Older Critical'); // 2026-12-15
});


