import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Bike, BellRing, CalendarDays, Check, ChevronDown, CircleDollarSign, ClipboardList, Gauge, LayoutDashboard, Plus, Search, Settings2, Trash2, Wrench, X } from 'lucide-react';

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
const dateLabel = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const emptyBike = { name: '', brand: '', model: '', registration: '', year: new Date().getFullYear(), odometer: '', serviceInterval: 3000, lastServiceKm: 0, lastServiceDate: '', notes: '' };
const emptyService = { bikeId: '', date: new Date().toISOString().slice(0, 10), odometer: '', type: 'Periodic service', cost: '', workshop: '', notes: '' };

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  if (!response.ok) { let message = 'Something went wrong.'; try { message = (await response.json()).error || message; } catch {} throw new Error(message); }
  if (response.status === 204) return null;
  return response.json();
}

function App() {
  const [page, setPage] = useState('Overview');
  const [dashboard, setDashboard] = useState(null);
  const [bikes, setBikes] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState('');
  const [editingBike, setEditingBike] = useState(null);
  const [bikeForm, setBikeForm] = useState(emptyBike);
  const [serviceForm, setServiceForm] = useState(emptyService);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [d, b, s] = await Promise.all([api('/dashboard'), api('/bikes'), api('/maintenance')]);
      setDashboard(d); setBikes(b); setServices(s);
    } catch (e) { setError(`${e.message} Check that the backend is running on port 5000.`); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);

  const filteredBikes = useMemo(() => bikes.filter(b => `${b.name} ${b.brand} ${b.model} ${b.registration}`.toLowerCase().includes(search.toLowerCase())), [bikes, search]);
  const filteredServices = useMemo(() => services.filter(s => `${s.bike?.name || ''} ${s.bike?.registration || ''} ${s.type} ${s.workshop}`.toLowerCase().includes(search.toLowerCase())), [services, search]);
  const openAddBike = () => { setEditingBike(null); setBikeForm(emptyBike); setModal('bike'); };
  const openEditBike = bike => { setEditingBike(bike); setBikeForm({ ...bike }); setModal('bike'); };
  const openService = bikeId => { setServiceForm({ ...emptyService, bikeId: bikeId || bikes[0]?.id || '', odometer: bikeId ? bikes.find(b => b.id === bikeId)?.odometer ?? '' : '' }); setModal('service'); };
  const closeModal = () => { if (!saving) setModal(''); };

  async function saveBike(e) {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...bikeForm, year: Number(bikeForm.year), odometer: Number(bikeForm.odometer), serviceInterval: Number(bikeForm.serviceInterval), lastServiceKm: Number(bikeForm.lastServiceKm) };
      await api(editingBike ? `/bikes/${editingBike.id}` : '/bikes', { method: editingBike ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      setModal(''); setToast(editingBike ? 'Bike details updated.' : 'Bike added successfully.'); await refresh();
    } catch (e2) { setToast(e2.message); } finally { setSaving(false); }
  }
  async function saveService(e) {
    e.preventDefault(); setSaving(true);
    try {
      await api('/maintenance', { method: 'POST', body: JSON.stringify({ ...serviceForm, odometer: Number(serviceForm.odometer), cost: Number(serviceForm.cost) }) });
      setModal(''); setToast('Maintenance record saved.'); await refresh();
    } catch (e2) { setToast(e2.message); } finally { setSaving(false); }
  }
  async function deleteBike(bike) {
    if (!window.confirm(`Delete ${bike.name} (${bike.registration}) and its service history?`)) return;
    try { await api(`/bikes/${bike.id}`, { method: 'DELETE' }); setToast('Bike and associated history deleted.'); await refresh(); }
    catch (e) { setToast(e.message); }
  }
  async function deleteService(service) {
    if (!window.confirm('Delete this maintenance record?')) return;
    try { await api(`/maintenance/${service.id}`, { method: 'DELETE' }); setToast('Service record deleted.'); await refresh(); }
    catch (e) { setToast(e.message); }
  }

  const nav = [
    { label: 'Overview', icon: LayoutDashboard }, { label: 'My Bikes', icon: Bike }, { label: 'Maintenance Log', icon: ClipboardList }
  ];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Bike size={23}/></div><div><strong>RideCare</strong><span>MAINTENANCE HUB</span></div></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{nav.map(item => <button key={item.label} className={`nav-item ${page === item.label ? 'active' : ''}`} onClick={() => { setPage(item.label); setSearch(''); }}><item.icon size={18}/><span>{item.label}</span>{item.label === 'My Bikes' && <span className="nav-count">{bikes.length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-icon"><Wrench size={19}/></div><div><strong>Keep your ride ready</strong><p>Track every service, mile and expense in one place.</p></div></div>
      <div className="profile"><div className="avatar">RC</div><div className="profile-info"><strong>Bike Owner</strong><span>Personal workspace</span></div><ChevronDown size={16}/></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{page}</strong></div><div className="top-actions"><div className="status-pill"><span className="status-dot"/> System ready</div><button className="icon-button" title="Service reminders" onClick={() => { setPage('Overview'); document.getElementById('reminders')?.scrollIntoView({ behavior: 'smooth' }); }}><BellRing size={18}/>{(dashboard?.dueCount || 0) > 0 && <i/>}</button><div className="avatar top-avatar">RC</div></div></header>
      <div className="content">
        {error && <div className="error-banner"><Activity size={18}/><span>{error}</span><button onClick={refresh}>Retry</button></div>}
        {loading && !dashboard ? <div className="loading"><div className="spinner"/><span>Loading your maintenance workspace…</span></div> : <>
          {page === 'Overview' && <>
            <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR GARAGE, ORGANIZED</div><h1>Good to see you back.</h1><p>Here’s the latest on your bikes and their maintenance health.</p></div><button className="primary-button" onClick={openAddBike}><Plus size={18}/> Add a bike</button></section>
            <section className="stat-grid">
              <StatCard icon={Bike} tone="blue" label="Registered bikes" value={dashboard?.totalBikes ?? 0} note="In your garage" />
              <StatCard icon={Wrench} tone="purple" label="Services recorded" value={dashboard?.totalServices ?? 0} note="Maintenance history" />
              <StatCard icon={BellRing} tone="amber" label="Service attention" value={dashboard?.dueCount ?? 0} note="Due within 500 km" />
              <StatCard icon={CircleDollarSign} tone="green" label="Total maintenance spend" value={money(dashboard?.totalSpend)} note="Across all records" />
            </section>
            <section className="overview-grid">
              <div className="panel bike-panel"><div className="panel-heading"><div><h2>Your garage</h2><p>A quick look at your registered rides.</p></div><button className="text-button" onClick={() => setPage('My Bikes')}>View all <span>→</span></button></div>
                {bikes.length ? <div className="garage-list">{bikes.slice(0,3).map(b => <BikeRow key={b.id} bike={b} onService={() => openService(b.id)} onEdit={() => openEditBike(b)}/>)}</div> : <EmptyState icon={Bike} title="Your garage is empty" text="Add your first bike to start tracking service intervals." action="Add a bike" onAction={openAddBike}/>}
              </div>
              <div className="panel reminders-panel" id="reminders"><div className="panel-heading"><div><h2>Service reminders</h2><p>Stay ahead of your next service.</p></div><div className="small-icon amber-icon"><BellRing size={18}/></div></div>
                {dashboard?.dueBikes?.length ? <div className="reminder-list">{dashboard.dueBikes.map(b => <div className="reminder-item" key={b.id}><div className="reminder-symbol"><Gauge size={18}/></div><div className="reminder-copy"><strong>{b.name}</strong><span>{b.kmUntilService <= 0 ? `${Math.abs(b.kmUntilService).toLocaleString()} km overdue` : `Service in ${b.kmUntilService.toLocaleString()} km`}</span></div><button className="mini-button" onClick={() => openService(b.id)}>Log service</button></div>)}</div> : <div className="all-good"><div className="check-circle"><Check size={22}/></div><strong>All caught up</strong><span>No bikes are due within the next 500 km.</span></div>}
                <div className="reminder-footer"><span className="footer-dot"/> Reminders use your odometer and service interval.</div>
              </div>
            </section>
            <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent maintenance</h2><p>Your latest service activity.</p></div><button className="text-button" onClick={() => setPage('Maintenance Log')}>Full history <span>→</span></button></div><ServiceTable services={(dashboard?.recentServices || []).map(s => ({ ...s, bike: bikes.find(b => b.id === s.bikeId) || null }))} onDelete={deleteService}/></section>
          </>}
          {page === 'My Bikes' && <>
            <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> GARAGE MANAGEMENT</div><h1>My bikes</h1><p>Manage your vehicles, odometer readings and service intervals.</p></div><button className="primary-button" onClick={openAddBike}><Plus size={18}/> Add a bike</button></section>
            <SearchBar value={search} onChange={setSearch} placeholder="Search by bike, model or registration…"/>
            {filteredBikes.length ? <div className="bike-card-grid">{filteredBikes.map(b => <BikeCard key={b.id} bike={b} onService={() => openService(b.id)} onEdit={() => openEditBike(b)} onDelete={() => deleteBike(b)}/>)}</div> : <EmptyState icon={Bike} title="No bikes found" text={search ? 'Try a different search term.' : 'Add your first bike to get started.'} action={search ? 'Clear search' : 'Add a bike'} onAction={() => search ? setSearch('') : openAddBike()}/>}
          </>}
          {page === 'Maintenance Log' && <>
            <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> SERVICE HISTORY</div><h1>Maintenance log</h1><p>Every service, repair and expense in one searchable timeline.</p></div><button className="primary-button" onClick={() => openService()} disabled={!bikes.length}><Plus size={18}/> Log maintenance</button></section>
            <SearchBar value={search} onChange={setSearch} placeholder="Search bike, service type or workshop…"/>
            <section className="panel log-panel"><ServiceTable services={filteredServices} onDelete={deleteService} showBike/></section>
          </>}
        </>}
        <footer className="app-footer"><span>© {new Date().getFullYear()} RideCare</span><span>Built for better bike care <span className="footer-heart">♥</span></span><span><span className="status-dot"/> Data stored locally</span></footer>
      </div>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) closeModal(); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-header"><div><div className="eyebrow"><span className="eyebrow-line"/> GARAGE RECORD</div><h2 id="modal-title">{modal === 'bike' ? editingBike ? 'Edit bike details' : 'Add a bike' : 'Log maintenance'}</h2><p>{modal === 'bike' ? 'Keep your vehicle information up to date.' : 'Record a service to update the bike’s odometer and next service.'}</p></div><button className="icon-button close-button" onClick={closeModal} aria-label="Close"><X size={19}/></button></div>
      {modal === 'bike' ? <form onSubmit={saveBike}><div className="form-grid"><Field label="Bike nickname *"><input required value={bikeForm.name} onChange={e => setBikeForm({ ...bikeForm, name: e.target.value })} placeholder="e.g. Daily Commuter"/></Field><Field label="Registration number *"><input required value={bikeForm.registration} onChange={e => setBikeForm({ ...bikeForm, registration: e.target.value })} placeholder="MH12AB1234"/></Field><Field label="Brand *"><input required value={bikeForm.brand} onChange={e => setBikeForm({ ...bikeForm, brand: e.target.value })} placeholder="e.g. Honda"/></Field><Field label="Model *"><input required value={bikeForm.model} onChange={e => setBikeForm({ ...bikeForm, model: e.target.value })} placeholder="e.g. Shine 125"/></Field><Field label="Model year"><input type="number" min="1900" max="2100" value={bikeForm.year} onChange={e => setBikeForm({ ...bikeForm, year: e.target.value })}/></Field><Field label="Current odometer (km)"><input type="number" min="0" required value={bikeForm.odometer} onChange={e => setBikeForm({ ...bikeForm, odometer: e.target.value })}/></Field><Field label="Service interval (km)"><input type="number" min="100" required value={bikeForm.serviceInterval} onChange={e => setBikeForm({ ...bikeForm, serviceInterval: e.target.value })}/></Field><Field label="Last service at (km)"><input type="number" min="0" value={bikeForm.lastServiceKm} onChange={e => setBikeForm({ ...bikeForm, lastServiceKm: e.target.value })}/></Field><Field label="Last service date"><input type="date" value={bikeForm.lastServiceDate || ''} onChange={e => setBikeForm({ ...bikeForm, lastServiceDate: e.target.value })}/></Field><Field label="Notes" wide><textarea rows="2" value={bikeForm.notes || ''} onChange={e => setBikeForm({ ...bikeForm, notes: e.target.value })} placeholder="Optional notes about this bike"/></Field></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={closeModal}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : <><Check size={17}/> {editingBike ? 'Save changes' : 'Add bike'}</>}</button></div></form> : <form onSubmit={saveService}><div className="form-grid"><Field label="Bike *" wide><select required value={serviceForm.bikeId} onChange={e => { const b = bikes.find(x => x.id === e.target.value); setServiceForm({ ...serviceForm, bikeId: e.target.value, odometer: b?.odometer ?? '' }); }}><option value="">Select a bike</option>{bikes.map(b => <option key={b.id} value={b.id}>{b.name} — {b.registration}</option>)}</select></Field><Field label="Service date *"><input type="date" required value={serviceForm.date} onChange={e => setServiceForm({ ...serviceForm, date: e.target.value })}/></Field><Field label="Odometer reading (km) *"><input type="number" required min="0" value={serviceForm.odometer} onChange={e => setServiceForm({ ...serviceForm, odometer: e.target.value })}/></Field><Field label="Service type *"><select required value={serviceForm.type} onChange={e => setServiceForm({ ...serviceForm, type: e.target.value })}>{['Periodic service','Engine oil change','Brake service','Tyre replacement','Chain maintenance','Repair','Other'].map(x => <option key={x}>{x}</option>)}</select></Field><Field label="Cost (₹)"><input type="number" min="0" value={serviceForm.cost} onChange={e => setServiceForm({ ...serviceForm, cost: e.target.value })} placeholder="0"/></Field><Field label="Workshop"><input value={serviceForm.workshop} onChange={e => setServiceForm({ ...serviceForm, workshop: e.target.value })} placeholder="Workshop name"/></Field><Field label="Notes" wide><textarea rows="2" value={serviceForm.notes} onChange={e => setServiceForm({ ...serviceForm, notes: e.target.value })} placeholder="Parts changed, work completed…"/></Field></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={closeModal}>Cancel</button><button className="primary-button" disabled={saving || !bikes.length}>{saving ? 'Saving…' : <><Check size={17}/> Save service</>}</button></div></form>}</section></div>}
    {toast && <div className="toast"><span className="toast-mark"><Check size={16}/></span>{toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={15}/></button></div>}
  </div>;
}

function StatCard({ icon: Icon, tone, label, value, note }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note"><span className="stat-note-dot"/>{note}</div></div>; }
function BikeRow({ bike, onService, onEdit }) { const due = bike.kmUntilService <= 500; return <div className="bike-row"><div className="bike-art"><Bike size={27}/><span className="bike-art-dot"/></div><div className="bike-row-main"><div className="bike-row-title"><strong>{bike.name}</strong><span className={`service-status ${due ? 'due' : 'healthy'}`}><i/>{due ? bike.kmUntilService <= 0 ? 'Overdue' : 'Due soon' : 'On track'}</span></div><span className="bike-subtitle">{bike.brand} {bike.model} <span>·</span> {bike.registration}</span><div className="progress-meta"><span>{Number(bike.odometer).toLocaleString()} km</span><span>Next at {Number(bike.nextServiceKm).toLocaleString()} km</span></div><div className="progress-track"><div className={`progress-fill ${due ? 'progress-warning' : ''}`} style={{ width: `${Math.max(3, Math.min(100, Number(bike.odometer) / Math.max(1, Number(bike.nextServiceKm)) * 100))}%` }}/></div></div><div className="row-actions"><button className="quiet-button" onClick={onEdit} title="Edit bike"><Settings2 size={16}/></button><button className="quiet-button" onClick={onService} title="Log service"><Wrench size={16}/></button></div></div>; }
function BikeCard({ bike, onService, onEdit, onDelete }) { const due = bike.kmUntilService <= 500; const pct = Math.min(100, Math.max(0, Number(bike.odometer) / Math.max(1, Number(bike.nextServiceKm)) * 100)); return <article className="bike-card"><div className="bike-card-top"><div className="bike-card-art"><Bike size={30}/></div><span className={`service-status ${due ? 'due' : 'healthy'}`}><i/>{due ? bike.kmUntilService <= 0 ? 'Overdue' : 'Due soon' : 'On track'}</span></div><h3>{bike.name}</h3><p className="bike-card-model">{bike.brand} {bike.model}</p><div className="registration-chip"><span>REGISTRATION</span><strong>{bike.registration}</strong></div><div className="bike-metrics"><div><span>Current reading</span><strong>{Number(bike.odometer).toLocaleString()} <small>km</small></strong></div><div><span>Service interval</span><strong>{Number(bike.serviceInterval).toLocaleString()} <small>km</small></strong></div></div><div className="card-progress"><div className="progress-meta"><span>Service interval progress</span><strong>{Math.round(pct)}%</strong></div><div className="progress-track"><div className={`progress-fill ${due ? 'progress-warning' : ''}`} style={{ width: `${pct}%` }}/></div><span className="next-service-note">{bike.kmUntilService <= 0 ? `${Math.abs(bike.kmUntilService).toLocaleString()} km overdue` : `${Number(bike.kmUntilService).toLocaleString()} km until next service`}</span></div><div className="bike-card-actions"><button className="secondary-button" onClick={onEdit}><Settings2 size={16}/> Edit</button><button className="primary-button" onClick={onService}><Wrench size={16}/> Log service</button><button className="icon-button delete-button" onClick={onDelete} title="Delete bike"><Trash2 size={17}/></button></div></article>; }
function ServiceTable({ services, onDelete, showBike = false }) { if (!services.length) return <EmptyState icon={ClipboardList} title="No service records yet" text="Maintenance entries will appear here once you log a service."/>; return <div className="table-wrap"><table><thead><tr><th>SERVICE</th>{showBike && <th>BIKE</th>}<th>DATE</th><th>ODOMETER</th><th>WORKSHOP</th><th>COST</th><th/></tr></thead><tbody>{services.map(s => <tr key={s.id}><td><div className="service-cell"><div className="service-cell-icon"><Wrench size={16}/></div><div><strong>{s.type}</strong><span>{s.notes || 'No notes added'}</span></div></div></td>{showBike && <td><div className="table-bike"><strong>{s.bike?.name || 'Unknown bike'}</strong><span>{s.bike?.registration || '—'}</span></div></td>}<td className="nowrap">{dateLabel(s.date)}</td><td className="nowrap">{Number(s.odometer).toLocaleString()} km</td><td>{s.workshop || <span className="muted">Not specified</span>}</td><td className="cost-cell">{money(s.cost)}</td><td><button className="quiet-button danger-quiet" onClick={() => onDelete(s)} title="Delete record"><Trash2 size={16}/></button></td></tr>)}</tbody></table></div>; }
function SearchBar({ value, onChange, placeholder }) { return <div className="search-bar"><Search size={18}/><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}/>{value && <button onClick={() => onChange('')} aria-label="Clear search"><X size={16}/></button>}</div>; }
function EmptyState({ icon: Icon, title, text, action, onAction }) { return <div className="empty-state"><div className="empty-icon"><Icon size={24}/></div><strong>{title}</strong><p>{text}</p>{action && <button className="secondary-button" onClick={onAction}>{action}</button>}</div>; }
function Field({ label, wide, children }) { return <label className={`field ${wide ? 'wide' : ''}`}><span>{label}</span>{children}</label>; }

export default App;
