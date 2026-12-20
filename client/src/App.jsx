import { useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, ArrowUpRight, CheckCircle2, CircleDot, ClipboardList, Cloud, Plus, RefreshCw, Search, Pencil, Trash2, Server, X, Layers3, Menu } from 'lucide-react';
import { api } from './api.js';
import { filterIncidents, summarize, severities, statuses, sortIncidents } from './incident-utils.js';
import { IncidentDialog, DeleteDialog } from './IncidentDialog.jsx';

const formatDate = value => new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
const badgeClass = value => value.toLowerCase().replaceAll(' ', '-');
const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'severity', label: 'Severity (Critical → Low)' }
];

function Stat({ label, value, detail, Icon, tone, action }) {
  return <button className={'stat-card ' + tone} onClick={action}>
    <div className="stat-top"><span className="stat-icon"><Icon size={19}/></span><ArrowUpRight size={15} className="stat-arrow"/></div>
    <span className="stat-label">{label}</span>
    <strong>{value}</strong><span className="stat-detail">{detail}</span>
  </button>;
}

function App() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [severity, setSeverity] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState('');
  const [navOpen, setNavOpen] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try { setIncidents(await api.list()); }
    catch (err) { setError(err.message || 'Unable to load incidents.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const summary = useMemo(() => summarize(incidents), [incidents]);
  const filtered = useMemo(() => sortIncidents(filterIncidents(incidents, { query, status, severity }), sortBy), [incidents, query, status, severity, sortBy]);
  function choose(nextStatus, nextSeverity = 'All') {
    setQuery('');
    setStatus(nextStatus);
    setSeverity(nextSeverity);
    setNavOpen(false);
  }
  const navItems = [
    { label: 'All incidents', value: 'All', icon: Layers3, count: summary.total },
    { label: 'Open', value: 'Open', icon: CircleDot, count: incidents.filter(i => i.status === 'Open').length },
    { label: 'Investigating', value: 'Investigating', icon: Activity, count: incidents.filter(i => i.status === 'Investigating').length },
    { label: 'Resolved', value: 'Resolved', icon: CheckCircle2, count: summary.resolved }
  ];
  async function save(data, id) {
    const updated = id ? await api.update(id, data) : await api.create(data);
    setIncidents(old => id ? old.map(i => i._id === id ? updated : i) : [updated, ...old]);
    if (!id) choose('All');
    setDialog(null);
    setToast(id ? 'Incident updated successfully.' : 'Incident created successfully.');
  }
  async function remove(id) {
    await api.remove(id);
    setIncidents(old => old.filter(i => i._id !== id));
    setDialog(null);
    setToast('Incident deleted.');
  }
  const hasFilters = query || status !== 'All' || severity !== 'All';

  return <div className="app-shell">
    <aside className={'sidebar' + (navOpen ? ' open' : '')}>
      <div className="brand"><div className="brand-mark"><Cloud size={23} strokeWidth={2.4}/><i/></div><span>OpsDesk<small>INCIDENT MANAGEMENT</small></span></div>
      <span className="nav-label">WORKSPACE</span>
      <nav aria-label="Incident views">
        {navItems.map(({label, value, icon: Icon, count}) => <button key={value} className={'nav-link ' + (status === value && severity === 'All' && !query ? 'active' : '')} onClick={() => choose(value)}><Icon size={18}/><span>{label}</span><small>{loading ? '—' : count}</small></button>)}
      </nav>
      <div className="sidebar-footer"><span className="footer-icon"><Server size={17}/></span><div>Operations workspace<small>Local team dashboard</small></div></div>
    </aside>
    {navOpen && <button className="nav-overlay" aria-label="Close navigation" onClick={() => setNavOpen(false)}/>}
    <div className="main-shell">
      <header className="topbar">
        <div className="breadcrumb"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setNavOpen(v => !v)}><Menu size={22}/></button><Cloud size={18}/><span>Operations</span><span className="slash">/</span><strong>Incidents</strong></div>
        <span className={'connection ' + (error ? 'connection-error' : loading ? 'connection-loading' : '')}><i/>{error ? 'Connection issue' : loading ? 'Connecting' : 'API connected'}</span>
      </header>
      <main>
        <div className="page-heading">
          <div><h1>Incident overview</h1><p>Report, prioritize and track service disruptions in one place.</p></div>
          <button className="button primary" disabled={loading || Boolean(error)} onClick={() => setDialog({ type: 'edit' })}><Plus size={19}/> Report incident</button>
        </div>
        <section className="stats" aria-label="Incident summary">
          <Stat label="Total incidents" value={summary.total} detail="All reported incidents" Icon={ClipboardList} tone="neutral" action={() => choose('All')}/>
          <Stat label="Active incidents" value={summary.active} detail="Open or investigating" Icon={Activity} tone="blue" action={() => choose('Active')}/>
          <Stat label="Critical active" value={summary.critical} detail="Require urgent attention" Icon={AlertCircle} tone="red" action={() => choose('Active', 'Critical')}/>
          <Stat label="Resolved" value={summary.resolved} detail="Successfully closed" Icon={CheckCircle2} tone="green" action={() => choose('Resolved')}/>
        </section>
        <section className="log-panel" aria-labelledby="incident-log-heading">
          <div className="panel-heading"><div><h2 id="incident-log-heading">Incident log <span className="count-chip">{loading ? '—' : filtered.length}</span></h2><p>Manage and monitor reported issues.</p></div><button className="button secondary refresh" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? 'spin' : ''}/> Refresh</button></div>
          <div className="filter-row">
            <div className="search"><Search size={17}/><input aria-label="Search incidents" placeholder="Search incidents, services, teams..." value={query} onChange={e => setQuery(e.target.value)}/>{query && <button aria-label="Clear search" className="icon-button" onClick={() => setQuery('')}><X size={15}/></button>}</div>
            <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}>{['All', 'Active', ...statuses].map(s => <option key={s} value={s}>{s === 'All' ? 'All statuses' : s}</option>)}</select>
            <select aria-label="Filter by severity" value={severity} onChange={e => setSeverity(e.target.value)}>{['All', ...severities].map(s => <option key={s} value={s}>{s === 'All' ? 'All severities' : s}</option>)}</select>
            <select aria-label="Sort by" value={sortBy} onChange={e => setSortBy(e.target.value)}>{sortOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
            {hasFilters && <button className="button text-button" onClick={() => choose('All')}>Clear filters</button>}
          </div>
          {error ? <div className="empty-state" role="alert"><AlertCircle size={32}/><h3>Couldn't load incidents</h3><p>{error}</p><button className="button secondary" onClick={load}>Try again</button></div> :
          loading ? <div className="empty-state" role="status"><RefreshCw className="spin" size={28}/><p>Loading incidents…</p></div> :
          !filtered.length ? <div className="empty-state"><ClipboardList size={36}/><h3>{incidents.length ? 'No matching incidents' : 'No incidents reported yet'}</h3><p>{incidents.length ? 'Try a different search or clear the filters.' : 'Create your first incident to begin tracking service issues.'}</p><button className="button primary" onClick={() => incidents.length ? choose('All') : setDialog({type:'edit'})}>{incidents.length ? 'Clear filters' : 'Report incident'}</button></div> :
          <div className="table-scroll"><table><thead><tr><th>Incident</th><th>Severity</th><th>Status</th><th>Assigned to</th><th>Reported</th><th className="actions-heading">Actions</th></tr></thead><tbody>
            {filtered.map(item => <tr key={item._id}>
              <td><button className="incident-title" onClick={() => setDialog({ type: 'edit', incident: item })}>{item.title}</button><div className="service"><Server size={13}/>{item.service}</div></td>
              <td><span className={'badge severity ' + badgeClass(item.severity)}><i/>{item.severity}</span></td>
              <td><span className={'badge status ' + badgeClass(item.status)}><i/>{item.status}</span></td>
              <td className={item.owner ? 'owner' : 'muted'}>{item.owner || 'Unassigned'}</td>
              <td className="date">{formatDate(item.createdAt)}</td>
              <td><div className="actions"><button className="icon-button" aria-label={'Edit ' + item.title} title="Edit incident" onClick={() => setDialog({type:'edit', incident:item})}><Pencil size={17}/></button><button className="icon-button delete" aria-label={'Delete ' + item.title} title="Delete incident" onClick={() => setDialog({type:'delete', incident:item})}><Trash2 size={17}/></button></div></td>
            </tr>)}
          </tbody></table></div>}
          <footer className="table-footer">{loading || error ? 'Incident log' : `Showing ${filtered.length} of ${incidents.length} incidents`}<span>Sort: {sortBy === 'severity' ? 'Severity' : 'Newest'}</span></footer>
        </section>
        <footer className="page-footer">OpsDesk <span>•</span> MERN incident tracker</footer>
      </main>
    </div>
    {dialog?.type === 'edit' && <IncidentDialog incident={dialog.incident} onClose={() => setDialog(null)} onSave={save}/>}
    {dialog?.type === 'delete' && <DeleteDialog incident={dialog.incident} onClose={() => setDialog(null)} onDelete={remove}/>}
    {toast && <div className="toast" role="status"><CheckCircle2 size={20}/>{toast}<button className="icon-button" aria-label="Dismiss notification" onClick={() => setToast('')}><X size={17}/></button></div>}
  </div>;
}
export default App;
