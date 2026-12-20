import { useEffect, useRef, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { blankIncident, severities, statuses } from './incident-utils.js';

export function IncidentDialog({ incident, onClose, onSave }) {
  const dialog = useRef(null);
  const [form, setForm] = useState(() => incident ? {
    title: incident.title, service: incident.service, description: incident.description || '',
    owner: incident.owner || '', severity: incident.severity, status: incident.status
  } : { ...blankIncident });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  function change(e) {
    const { name, value } = e.target;
    setForm(old => ({ ...old, [name]: value }));
    setFieldErrors(old => ({ ...old, [name]: undefined }));
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFieldErrors({});
    try {
      await onSave(form, incident?._id);
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.fields || {});
    } finally {
      setBusy(false);
    }
  }
  const props = name => ({
    id: name, name, value: form[name], onChange: change, disabled: busy,
    'aria-invalid': Boolean(fieldErrors[name]), 'aria-describedby': fieldErrors[name] ? name + '-error' : undefined
  });
  const fieldError = name => fieldErrors[name] && <span className="field-error" id={name + '-error'}>{fieldErrors[name]}</span>;
  return (
    <dialog ref={dialog} className="modal" aria-labelledby="dialog-heading" onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
      <header className="modal-header">
        <div><h2 id="dialog-heading">{incident ? 'Edit incident' : 'Report incident'}</h2><p>{incident ? 'Update the incident details and status.' : 'Record a service disruption or operational issue.'}</p></div>
        <button className="icon-button" aria-label="Close dialog" onClick={onClose} disabled={busy}><X size={20}/></button>
      </header>
      <form onSubmit={submit} className="incident-form">
        {error && <div className="error-box" role="alert"><AlertTriangle size={17}/>{error}</div>}
        <label htmlFor="title">Incident title <span className="required">*</span></label>
        <input {...props('title')} placeholder="e.g. API gateway returns 502 errors" minLength={4} maxLength={100} required autoFocus/>
        {fieldError('title')}
        <div className="form-grid">
          <div><label htmlFor="service">Affected service <span className="required">*</span></label><input {...props('service')} placeholder="e.g. API Gateway" minLength={2} maxLength={60} required/>{fieldError('service')}</div>
          <div><label htmlFor="owner">Assigned to</label><input {...props('owner')} placeholder="Team or person" maxLength={60}/>{fieldError('owner')}</div>
          <div><label htmlFor="severity">Severity</label><select {...props('severity')}>{severities.map(s => <option key={s}>{s}</option>)}</select>{fieldError('severity')}</div>
          <div><label htmlFor="status">Status</label><select {...props('status')}>{statuses.map(s => <option key={s}>{s}</option>)}</select>{fieldError('status')}</div>
        </div>
        <label htmlFor="description">Description</label>
        <textarea {...props('description')} placeholder="Describe the impact, observations, or next steps..." rows={4} maxLength={1000}/>
        {fieldError('description')}
        <div className="character-count">{form.description.length}/1000</div>
        <footer className="dialog-footer">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="button primary" type="submit" disabled={busy}>{busy ? 'Saving…' : incident ? 'Save changes' : 'Create incident'}</button>
        </footer>
      </form>
    </dialog>
  );
}

export function DeleteDialog({ incident, onClose, onDelete }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  async function remove() {
    setBusy(true);
    setError('');
    try { await onDelete(incident._id); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <dialog className="modal small-modal" ref={dialog} aria-labelledby="delete-heading" onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
    <header className="modal-header"><div><h2 id="delete-heading">Delete incident?</h2><p>This action cannot be undone.</p></div><button aria-label="Close dialog" className="icon-button" onClick={onClose} disabled={busy}><X size={20}/></button></header>
    <div className="delete-content">
      <p>Remove <strong>{incident.title}</strong> from the incident log?</p>
      {error && <div className="error-box" role="alert">{error}</div>}
      <footer className="dialog-footer"><button className="button secondary" onClick={onClose} disabled={busy} autoFocus>Cancel</button><button className="button danger" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : 'Delete incident'}</button></footer>
    </div>
  </dialog>;
}
