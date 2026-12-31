import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Heart, Calendar, HandCoins, MessageSquare, Bell, Settings, Building2, Users, BarChart3, Plus, Send, Check, X } from 'lucide-react';
import { api, crore, priceLabel } from '../../services/api.js';
import { PropertyCard, Empty, Loading, Field, Modal } from '../../components/common/ui.jsx';

export function Auth({ mode, go, setUser, toast }) {
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'buyer' });
  const [resetToken, setResetToken] = useState('');
  const submit = async e => {
    e.preventDefault();
    try {
      if (mode === 'forgot') { const r = await api('/auth/forgot', { method: 'POST', body: { email: f.email } }); toast(r.message + (r.demoNote ? ' ' + r.demoNote : '')); if (r.demoToken) setResetToken(r.demoToken); return; }
      if (mode === 'reset') { await api('/auth/reset', { method: 'POST', body: { token: resetToken || f.token, password: f.password } }); toast('Password reset. Sign in with the new password.'); go('login'); return; }
      const r = await api(mode === 'register' ? '/auth/register' : '/auth/login', { method: 'POST', body: f });
      setUser(r.user); toast(`Welcome, ${r.user.name}.`); go('dashboard');
    } catch (err) { toast(err.message); }
  };
  return <section className="section"><div className="wrap split" style={{ alignItems: 'stretch' }}>
    <img className="tall" src="https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Luxury living room" />
    <div>
      <div className="eyebrow">Haven account</div>
      <h1 style={{ fontSize: 44, margin: '14px 0 24px' }}>{mode === 'register' ? 'Create your account' : mode === 'forgot' ? 'Forgot password' : mode === 'reset' ? 'Reset password' : 'Welcome back'}</h1>
      <form style={{ display: 'grid', gap: 14 }} onSubmit={submit}>
        {mode === 'register' && <><Field label="Full name"><input className="input" required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="I am a"><select className="input" value={f.role} onChange={e => setF({ ...f, role: e.target.value })}><option value="buyer">Buyer</option><option value="seller">Seller</option><option value="agent">Agent</option></select></Field></>}
        {mode !== 'reset' && <Field label="Email"><input className="input" type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field>}
        {mode === 'reset' && <Field label="Reset token"><input className="input" required value={resetToken || f.token || ''} onChange={e => setResetToken(e.target.value)} /></Field>}
        {mode !== 'forgot' && <Field label="Password"><input className="input" type="password" required minLength={8} value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></Field>}
        <button className="btn gold">{mode === 'register' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : mode === 'reset' ? 'Reset password' : 'Sign in'}</button>
      </form>
      {resetToken && mode === 'forgot' && <p style={{ color: 'var(--muted)' }}>Demo token ready — <button className="chip" onClick={() => go('reset')}>continue to reset</button></p>}
      <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
        {mode !== 'login' && <button className="chip" onClick={() => go('login')}>Sign in</button>}
        {mode !== 'register' && <button className="chip" onClick={() => go('register')}>Create account</button>}
        {mode === 'login' && <button className="chip" onClick={() => go('forgot')}>Forgot password</button>}
      </div>
      <div className="card" style={{ padding: 18, marginTop: 24 }}>
        <b>Demo accounts</b> (password <code>Demo@1234</code>)
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          {[['Admin', 'admin@haven.demo'], ['Agent', 'agent1@haven.demo'], ['Seller', 'seller@haven.demo'], ['Buyer', 'buyer@haven.demo']].map(([label, email]) =>
            <button key={email} className="chip" onClick={() => setF({ ...f, email, password: 'Demo@1234' })}>{label}</button>)}
        </div>
      </div>
    </div></div></section>;
}

const sideBtn = (items, view, setView) => items.map(([id, label, Icon]) =>
  <button key={id} className={view === id ? 'on' : ''} onClick={() => setView(id)}><Icon size={17} /> {label}</button>);

export function BuyerDashboard({ user, setUser, go, favs, onFav, compare, onCompare, toast }) {
  const [view, setView] = useState('overview'), [d, setD] = useState(null);
  const load = () => api('/me/dashboard').then(setD).catch(e => toast(e.message));
  useEffect(load, []);
  if (!d) return <div className="wrap section"><Loading /></div>;
  const cards = list => list.length ? <div className="grid g3">{list.map(p => <PropertyCard key={p.id} p={p} go={go} fav={favs.includes(p.id)} onFav={onFav} compare={compare.includes(p.id)} onCompare={onCompare} />)}</div> : <Empty title="Nothing saved yet" body="Tap the heart on any home to save it here." />;
  return <div className="dash">
    <aside className="side"><div className="logo"><span className="logo-mark"><Building2 color="#B69A68" size={20} /></span><span><b>HAVEN</b><small>BUYER PORTAL</small></span></div>
      <h4>{user.name}</h4>
      {sideBtn([['overview', 'Overview', LayoutDashboard], ['favourites', 'Saved homes', Heart], ['appointments', 'Viewings', Calendar], ['offers', 'Offers & transaction', HandCoins], ['messages', 'Messages', MessageSquare], ['notifications', 'Notifications', Bell], ['settings', 'Settings & checklist', Settings]], view, v => v === 'messages' || v === 'notifications' ? go(v) : setView(v))}
      <h4>Discover</h4><button onClick={() => go('listings', {})}><Building2 size={17} /> Browse homes</button><button onClick={() => go('concierge')}><Send size={17} /> AI Concierge</button>
    </aside>
    <main className="main">
      <div className="eyebrow">Buyer portal · demo data</div><h1 style={{ fontSize: 40, margin: '10px 0' }}>Assalam-o-Alaikum, {user.name.split(' ')[0]}.</h1>
      {view === 'overview' && <>
        <div className="kpis">{[['Saved homes', d.favourites.length], ['Viewings', d.appointments.length], ['Offers', d.offers.length], ['Saved searches', user.savedSearches?.length || 0]].map(([k, v]) => <div key={k} className="card kpi"><span>{k}</span><b>{v}</b></div>)}</div>
        <h2 style={{ fontSize: 28, margin: '24px 0 14px' }}>Matched for you <small style={{ color: 'var(--muted)', fontSize: 13 }}>(transparent rule-based match)</small></h2>
        <div className="grid g3">{d.recommendations.slice(0, 3).map(({ property: p, match }) => <div key={p.id}><PropertyCard p={p} go={go} fav={favs.includes(p.id)} onFav={onFav} compare={compare.includes(p.id)} onCompare={onCompare} /><p style={{ fontSize: 13, color: 'var(--muted)' }}>Match {match.score}% — {match.parts.map(x => x.note).join(' · ')}</p></div>)}</div>
        <h2 style={{ fontSize: 28, margin: '32px 0 14px' }}>Recently viewed</h2>{cards(d.recentlyViewed)}
      </>}
      {view === 'favourites' && <>{cards(d.favourites)}
        <h2 style={{ fontSize: 26, margin: '32px 0 12px' }}>Collections</h2>
        {(user.collections || []).map(c => <div key={c.id} className="card" style={{ padding: 18, marginBottom: 10 }}><b>{c.name}</b> · {c.propertyIds.length} homes</div>)}
        <NewCollection user={user} setUser={setUser} toast={toast} />
        <h2 style={{ fontSize: 26, margin: '32px 0 12px' }}>Saved searches & alerts</h2>
        {(user.savedSearches || []).map(s => <div key={s.id} className="card" style={{ padding: 16, marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}><span><b>{s.name}</b><br /><small style={{ color: 'var(--muted)' }}>{JSON.stringify(s.filters)}</small></span>
          <button className="chip" onClick={async () => { await api('/me/saved-searches/' + s.id, { method: 'DELETE' }); const me = await api('/auth/me'); setUser(me.user); toast('Saved search removed.'); }}>Delete</button></div>)}
        {(user.alerts || []).map(a => <div key={a.id} className="card" style={{ padding: 16, marginBottom: 10 }}>{a.kind} alert · {a.active ? 'active' : 'paused'}</div>)}
      </>}
      {view === 'appointments' && (d.appointments.length ? d.appointments.map(a => <div key={a.id} className="card" style={{ padding: 20, marginBottom: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div><b>{a.property?.title}</b><br /><span style={{ color: 'var(--muted)' }}>{a.date} · {a.time} · <span className="badge gold">{a.status}</span></span></div>
        <div style={{ display: 'flex', gap: 8 }}><button className="chip" onClick={async () => { await api('/appointments/' + a.id, { method: 'PATCH', body: { status: 'reschedule-requested' } }); load(); toast('Reschedule requested.'); }}>Reschedule</button>
          <button className="chip" onClick={async () => { await api('/appointments/' + a.id, { method: 'PATCH', body: { status: 'cancelled' } }); load(); toast('Viewing cancelled.'); }}>Cancel</button></div></div>) : <Empty title="No viewings yet" />)}
      {view === 'offers' && <>
        {d.offers.map(o => <div key={o.id} className="card" style={{ padding: 20, marginBottom: 12 }}><b>{o.property?.title}</b> · {crore(o.amount)} · <span className="badge gold">{o.status}</span>
          {o.history.map((h, i) => <div key={i} style={{ color: 'var(--muted)', fontSize: 13 }}>{h.by}: {crore(h.amount)} — {h.note}</div>)}</div>)}
        {d.transactions.map(t => <div key={t.id} className="card" style={{ padding: 20, marginBottom: 12 }}><b>Transaction</b> · stage {t.stage} · deposit {t.depositStatus}
          {t.milestones.map(m => <div key={m.label}>{m.done ? '✓' : '○'} {m.label}</div>)}
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>Payments are records only until a verified provider is connected — no fake payment success.</p>
          <button className="chip" onClick={async () => { await api('/transactions/' + t.id, { method: 'PATCH', body: { stage: 'cancelled' } }); load(); toast('Cancellation recorded with refund tracking.'); }}>Request cancellation</button></div>)}
        {!d.offers.length && <Empty title="No offers yet" body="Open a home and choose Make an offer." />}</>}
      {view === 'settings' && <SettingsForm user={user} setUser={setUser} toast={toast} />}
    </main></div>;
}
function NewCollection({ user, setUser, toast }) {
  const [name, setName] = useState('');
  return <form style={{ display: 'flex', gap: 10 }} onSubmit={async e => { e.preventDefault(); await api('/me/collections', { method: 'POST', body: { name } }); setUser((await api('/auth/me')).user); setName(''); toast('Collection created.'); }}>
    <input className="input" placeholder="New collection name" value={name} onChange={e => setName(e.target.value)} required /><button className="btn small gold"><Plus size={15} /> Create</button></form>;
}
export function SettingsForm({ user, setUser, toast }) {
  const [f, setF] = useState({ name: user.name, city: user.city || '', bio: user.bio || '', preferences: user.preferences || {}, notificationPrefs: user.notificationPrefs || {}, checklist: user.checklist || [] });
  const save = async extra => { try { const r = await api('/auth/profile', { method: 'PATCH', body: { ...f, ...extra } }); setUser(r.user); toast('Saved.'); } catch (e) { toast(e.message); } };
  return <div style={{ display: 'grid', gap: 20, maxWidth: 760 }}>
    <div className="card" style={{ padding: 24, display: 'grid', gap: 14 }}><h3 style={{ fontSize: 24 }}>Profile & requirements</h3>
      <Field label="Name"><input className="input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="City"><input className="input" value={f.city} onChange={e => setF({ ...f, city: e.target.value })} /></Field>
      <Field label="Budget (PKR)"><input className="input" type="number" value={f.preferences.budget || ''} onChange={e => setF({ ...f, preferences: { ...f.preferences, budget: +e.target.value } })} /></Field>
      <Field label="Preferred bedrooms"><input className="input" type="number" value={f.preferences.bedrooms || ''} onChange={e => setF({ ...f, preferences: { ...f.preferences, bedrooms: +e.target.value } })} /></Field>
      <button className="btn gold" style={{ justifySelf: 'start' }} onClick={() => save()}>Save profile</button></div>
    <div className="card" style={{ padding: 24 }}><h3 style={{ fontSize: 24, marginBottom: 14 }}>Buying checklist & documents</h3>
      {f.checklist.map((c, i) => <label key={c.id} style={{ display: 'block', padding: '8px 0' }}><input type="checkbox" checked={c.done} onChange={e => { const cl = [...f.checklist]; cl[i] = { ...c, done: e.target.checked }; setF({ ...f, checklist: cl }); }} /> {c.label}</label>)}
      <button className="btn small" onClick={() => save()}>Save checklist</button>
      <p style={{ color: 'var(--muted)', fontSize: 13 }}>Document uploads activate with Cloudinary config; checklist state is stored now.</p></div>
    <div className="card" style={{ padding: 24 }}><h3 style={{ fontSize: 24, marginBottom: 14 }}>Notification preferences</h3>
      {['inApp', 'email', 'sms', 'whatsapp'].map(k => <label key={k} style={{ display: 'block', padding: '6px 0' }}><input type="checkbox" checked={!!f.notificationPrefs[k]} onChange={e => setF({ ...f, notificationPrefs: { ...f.notificationPrefs, [k]: e.target.checked } })} /> {k}{k !== 'inApp' ? ' (provider config required)' : ' (works now)'}</label>)}
      <button className="btn small" onClick={() => save()}>Save preferences</button></div>
  </div>;
}

export function SubmitProperty({ user, go, toast, onDone }) {
  const [f, setF] = useState({ title: '', city: 'Lahore', area: '', type: 'House', purpose: 'buy', price: '', bedrooms: 3, bathrooms: 2, areaSqft: '', furnishing: 'Semi-furnished', description: '', amenities: 'Garden, Covered parking', images: ['https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1600'] });
  const [desc, setDesc] = useState(null);
  const gallery = ['1396122', '323780', '106399', '1571460', '1457842', '259600'];
  return <form className="card" style={{ padding: 28, display: 'grid', gap: 14 }} onSubmit={async e => { e.preventDefault(); try { const r = await api('/properties', { method: 'POST', body: { ...f, price: +f.price, areaSqft: +f.areaSqft, bedrooms: +f.bedrooms, bathrooms: +f.bathrooms, amenities: f.amenities.split(',').map(s => s.trim()).filter(Boolean), ownershipDocs: ['Ownership deed (demo upload)'] } }); toast(r.message + (r.property.duplicates?.length ? ` Duplicate check flagged ${r.property.duplicates.length} similar listing(s) for human review.` : '')); onDone?.(); } catch (err) { toast(err.message); } }}>
    <h3 style={{ fontSize: 26 }}>Submit a property</h3>
    <div className="grid g2">
      <Field label="Title"><input className="input" required value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="The Courtyard House" /></Field>
      <Field label="Area / neighbourhood"><input className="input" required value={f.area} onChange={e => setF({ ...f, area: e.target.value })} placeholder="DHA Phase 6" /></Field>
      <Field label="City"><select className="input" value={f.city} onChange={e => setF({ ...f, city: e.target.value })}>{['Lahore', 'Karachi', 'Islamabad', 'Faisalabad'].map(c => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Type"><select className="input" value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>{['House', 'Apartment', 'Villa', 'Penthouse', 'Plot', 'Commercial'].map(c => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Purpose"><select className="input" value={f.purpose} onChange={e => setF({ ...f, purpose: e.target.value })}><option value="buy">For sale</option><option value="rent">For rent</option></select></Field>
      <Field label="Price (PKR)"><input className="input" type="number" required value={f.price} onChange={e => setF({ ...f, price: e.target.value })} /></Field>
      <Field label="Bedrooms"><input className="input" type="number" value={f.bedrooms} onChange={e => setF({ ...f, bedrooms: e.target.value })} /></Field>
      <Field label="Area (sq ft)"><input className="input" type="number" required value={f.areaSqft} onChange={e => setF({ ...f, areaSqft: e.target.value })} /></Field>
    </div>
    <Field label="Cover photo (demo gallery; Cloudinary upload activates with config)"><div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{gallery.map(id =>
      <img key={id} src={`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`} alt="" onClick={() => setF({ ...f, images: [`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`, 'https://images.pexels.com/photos/1080721/pexels-photo-1080721.jpeg?auto=compress&cs=tinysrgb&w=1600'] })} style={{ width: 110, height: 76, objectFit: 'cover', borderRadius: 4, cursor: 'pointer', outline: f.images[0].includes(id) ? '3px solid var(--accent)' : 'none' }} />)}</div></Field>
    <Field label="Amenities (comma separated)"><input className="input" value={f.amenities} onChange={e => setF({ ...f, amenities: e.target.value })} /></Field>
    <Field label="Description"><textarea className="input" rows={3} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} /></Field>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      <button type="button" className="btn ghost" onClick={async () => { const r = await api('/ai/describe', { method: 'POST', body: { property: { ...f, price: +f.price || 0, areaSqft: +f.areaSqft || 0, amenities: f.amenities.split(',').map(s => s.trim()), verified: false } } }); setDesc(r); setF(s => ({ ...s, description: r.description })); }}>Generate description from my fields</button>
      <button className="btn gold">Submit for approval</button>
    </div>
    {desc && <p style={{ color: 'var(--muted)', fontSize: 13 }}>{desc.basis} Caption: {desc.caption}</p>}
    <p style={{ color: 'var(--muted)', fontSize: 13 }}>Ownership verification is submitted with the listing; the verified badge appears only after reviewer approval.</p>
  </form>;
}
export function SellerDashboard({ user, go, toast }) {
  const [view, setView] = useState('overview'), [d, setD] = useState(null);
  const load = () => api('/me/listings').then(setD).catch(e => toast(e.message));
  useEffect(load, []);
  if (!d) return <div className="wrap section"><Loading /></div>;
  return <div className="dash"><aside className="side"><div className="logo"><span className="logo-mark"><Building2 color="#B69A68" size={20} /></span><span><b>HAVEN</b><small>SELLER PORTAL</small></span></div>
    <h4>{user.name}</h4>{sideBtn([['overview', 'My listings', LayoutDashboard], ['submit', 'Submit property', Plus], ['offers', 'Interested buyers & offers', HandCoins], ['analytics', 'Listing analytics', BarChart3]], view, setView)}
    <h4>Account</h4><button onClick={() => go('messages')}><MessageSquare size={17} /> Messages</button><button onClick={() => go('notifications')}><Bell size={17} /> Notifications</button></aside>
    <main className="main"><div className="eyebrow">Seller portal · demo data</div><h1 style={{ fontSize: 40, margin: '10px 0 24px' }}>Your properties, professionally managed.</h1>
      {view === 'submit' && <SubmitProperty user={user} go={go} toast={toast} onDone={() => { load(); setView('overview'); }} />}
      {view === 'overview' && (d.items.length ? d.items.map(p => <div key={p.id} className="card" style={{ padding: 18, marginBottom: 12, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <img src={p.images[0]} alt="" style={{ width: 130, height: 88, objectFit: 'cover', borderRadius: 4 }} />
        <div style={{ flex: 1 }}><b className="serif" style={{ fontSize: 20 }}>{p.title}</b><br /><span style={{ color: 'var(--muted)' }}>{priceLabel(p)} · {p.views} views · {p.inquiries} inquiries</span><br /><span className="badge gold">{p.status}</span> {p.verified && <span className="badge green">Verified</span>}</div>
        <div style={{ display: 'flex', gap: 8 }}><button className="chip" onClick={() => go('property', p.id)}>Preview</button>
          <button className="chip" onClick={async () => { await api('/properties/' + p.id, { method: 'PATCH', body: { renew: true } }); toast('Listing renewed for 60 days.'); }}>Renew</button>
          <button className="chip" onClick={async () => { await api('/properties/' + p.id, { method: 'DELETE' }); load(); toast('Listing removed (soft-delete, audit retained).'); }}>Remove</button></div></div>) : <Empty title="No listings yet" body="Submit your first property for approval." />)}
      {view === 'offers' && (d.offers.length ? d.offers.map(o => <OfferRow key={o.id} o={o} toast={toast} reload={load} />) : <Empty title="No offers yet" />)}
      {view === 'analytics' && <div className="kpis">{[['Listings', d.items.length], ['Total views', d.items.reduce((a, p) => a + p.views, 0)], ['Inquiries', d.items.reduce((a, p) => a + p.inquiries, 0)], ['Favourites', d.items.reduce((a, p) => a + p.favourites, 0)]].map(([k, v]) => <div key={k} className="card kpi"><span>{k}</span><b>{v}</b></div>)}</div>}
    </main></div>;
}
export function OfferRow({ o, toast, reload }) {
  const [amount, setAmount] = useState(o.amount);
  const act = async body => { await api('/offers/' + o.id, { method: 'PATCH', body }); toast('Offer updated: ' + (body.status || 'counter sent')); reload?.(); };
  return <div className="card" style={{ padding: 18, marginBottom: 12 }}><b>{crore(o.amount)}</b> · <span className="badge gold">{o.status}</span>
    {o.history.map((h, i) => <div key={i} style={{ color: 'var(--muted)', fontSize: 13 }}>{h.by}: {crore(h.amount)} — {h.note}</div>)}
    <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
      <input className="input" style={{ width: 180 }} type="number" value={amount} onChange={e => setAmount(+e.target.value)} />
      <button className="chip" onClick={() => act({ amount, note: 'Counter offer' })}>Counter</button>
      <button className="chip" onClick={() => act({ status: 'accepted' })}><Check size={14} /> Accept</button>
      <button className="chip" onClick={() => act({ status: 'rejected' })}><X size={14} /> Reject</button></div></div>;
}
export function AgentDashboard({ user, go, toast }) {
  const [view, setView] = useState('overview'), [d, setD] = useState(null);
  const load = () => api('/agent/dashboard').then(setD).catch(e => toast(e.message));
  useEffect(load, []);
  if (!d) return <div className="wrap section"><Loading /></div>;
  const stages = ['new', 'contacted', 'qualified', 'viewing', 'negotiation', 'won', 'lost'];
  return <div className="dash"><aside className="side"><div className="logo"><span className="logo-mark"><Building2 color="#B69A68" size={20} /></span><span><b>HAVEN</b><small>AGENT WORKSPACE</small></span></div>
    <h4>{user.name}</h4>{sideBtn([['overview', 'Overview', LayoutDashboard], ['listings', 'My listings', Building2], ['add', 'Add property', Plus], ['crm', 'Lead CRM pipeline', Users], ['calendar', 'Appointments', Calendar], ['performance', 'Performance & commission', BarChart3]], view, setView)}
    <h4>Account</h4><button onClick={() => go('messages')}><MessageSquare size={17} /> Messages</button><button onClick={() => go('notifications')}><Bell size={17} /> Notifications</button></aside>
    <main className="main"><div className="eyebrow">Agent workspace · demo data</div><h1 style={{ fontSize: 40, margin: '10px 0 24px' }}>Good day, {user.name.split(' ')[0]}.</h1>
      {view === 'overview' && <><div className="kpis">{Object.entries(d.kpis).map(([k, v]) => <div key={k} className="card kpi"><span>{k}</span><b>{k.toLowerCase().includes('commission') ? crore(v) : v}</b></div>)}</div>
        <h2 style={{ fontSize: 26, margin: '20px 0 12px' }}>Upcoming viewings</h2>
        {d.appointments.map(a => <div key={a.id} className="card" style={{ padding: 16, marginBottom: 10 }}>{a.date} · {a.time} · <span className="badge gold">{a.status}</span>
          <span style={{ float: 'right', display: 'flex', gap: 8 }}><button className="chip" onClick={async () => { await api('/appointments/' + a.id, { method: 'PATCH', body: { status: 'confirmed' } }); load(); }}>Confirm</button>
            <button className="chip" onClick={async () => { await api('/appointments/' + a.id, { method: 'PATCH', body: { status: 'cancelled' } }); load(); }}>Cancel</button></span></div>)}</>}
      {view === 'listings' && d.listings.map(p => <div key={p.id} className="card" style={{ padding: 16, marginBottom: 10, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <img src={p.images[0]} alt="" style={{ width: 110, height: 74, objectFit: 'cover', borderRadius: 4 }} />
        <div style={{ flex: 1 }}><b>{p.title}</b><br /><span style={{ color: 'var(--muted)' }}>{priceLabel(p)} · {p.views} views</span> <span className="badge gold">{p.status}</span></div>
        <button className="chip" onClick={() => go('property', p.id)}>View</button>
        <button className="chip" onClick={async () => { const price = prompt('New price (PKR)', p.price); if (price) { await api('/properties/' + p.id, { method: 'PATCH', body: { price: +price } }); load(); toast('Price updated; favouriters notified on drops.'); } }}>Edit price</button>
        <button className="chip" onClick={async () => { await api('/properties/' + p.id, { method: 'DELETE' }); load(); }}>Delete</button></div>)}
      {view === 'add' && <SubmitProperty user={user} go={go} toast={toast} onDone={() => { load(); setView('listings'); }} />}
      {view === 'crm' && <><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><p style={{ color: 'var(--muted)', margin: 0 }}>Lead scores are rule-based from provided fields, labelled — not AI predictions.</p>
        <a className="btn small ghost" href="/api/v1/leads/export.csv">Export CSV</a></div>
        <div className="pipeline">{stages.map(stage => <div key={stage} className="pipe-col"><h4>{stage} · {d.leads.filter(l => l.stage === stage).length}</h4>
          {d.leads.filter(l => l.stage === stage).map(l => <div key={l.id} className="lead-card"><b>{l.name}</b><br />{l.city} · {l.budget ? crore(l.budget) : 'budget —'}<br />
            <span className="badge gold">Score {l.score.score}</span> <span className="badge">{l.priority}</span>
            <div style={{ color: 'var(--muted)', fontSize: 12 }}>{l.score.reasons.join(' · ')}</div>
            <select className="input" style={{ marginTop: 8, padding: 6 }} value={l.stage} onChange={async e => { await api('/leads/' + l.id, { method: 'PATCH', body: { stage: e.target.value } }); load(); }}>
              {stages.map(s => <option key={s}>{s}</option>)}</select>
            <button className="chip" style={{ marginTop: 8 }} onClick={async () => { const note = prompt('Follow-up note'); if (note) { await api('/leads/' + l.id, { method: 'PATCH', body: { note, task: 'Follow up: ' + note } }); load(); toast('Note + reminder task saved.'); } }}>Add note / task</button>
          </div>)}</div>)}</div></>}
      {view === 'calendar' && d.appointments.map(a => <div key={a.id} className="card" style={{ padding: 16, marginBottom: 10 }}>{a.date} · {a.time} · {a.status} · {a.notes}</div>)}
      {view === 'performance' && <><div className="kpis">{[['Conversion', d.kpis.conversionPct + '%'], ['Views', d.kpis.views], ['Inquiries', d.kpis.inquiries], ['Commission pending', crore(d.kpis.commissionPending)]].map(([k, v]) => <div key={k} className="card kpi"><span>{k}</span><b>{v}</b></div>)}</div>
        {d.commissions.map(c => <div key={c.id} className="card" style={{ padding: 16, marginBottom: 10 }}>Commission {crore(c.amount)} · {c.status} (demo record)</div>)}
        <p style={{ color: 'var(--muted)' }}>Calendar sync and reminder emails activate with provider configuration; in-app reminders work now.</p></>}
    </main></div>;
}
export function Messages({ user, go, toast, initialProperty }) {
  const [convs, setConvs] = useState([]), [active, setActive] = useState(null), [text, setText] = useState('');
  const load = async () => { const d = await api('/conversations'); setConvs(d.items); if (d.items.length && !active) setActive(d.items[0].id); };
  useEffect(() => { (async () => { if (initialProperty) await api('/conversations', { method: 'POST', body: { propertyId: initialProperty.id } }); load(); })(); }, []);
  const conv = convs.find(c => c.id === active);
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="eyebrow">Communication centre</div><h1 style={{ fontSize: 44, margin: '12px 0 24px' }}>Messages</h1>
    <div className="split" style={{ gridTemplateColumns: '340px 1fr', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: 10 }}>{convs.length ? convs.map(c => <button key={c.id} className="card" style={{ padding: 16, textAlign: 'left', outline: active === c.id ? '2px solid var(--accent)' : 'none' }} onClick={async () => { setActive(c.id); await api(`/conversations/${c.id}/read`, { method: 'POST' }); }}>
        <b>{c.other?.name}</b><br /><small style={{ color: 'var(--muted)' }}>{c.property?.title || 'General'} · {c.messages.length} messages</small></button>) : <Empty title="No conversations" body="Message an agent from any property page." />}</div>
      <div className="card">{conv ? <>
        <div className="chat">{conv.messages.map(m => <div key={m.id} className={'msg' + (m.fromId === user.id ? ' me' : '')}>{m.text}<div style={{ fontSize: 11, opacity: .7 }}>{new Date(m.at).toLocaleString()} · {m.readBy.length > 1 ? 'read' : 'sent'}</div></div>)}</div>
        <form style={{ display: 'flex', gap: 10, padding: 16, borderTop: '1px solid var(--line)' }} onSubmit={async e => { e.preventDefault(); await api(`/conversations/${conv.id}/messages`, { method: 'POST', body: { text } }); setText(''); load(); }}>
          <input className="input" value={text} onChange={e => setText(e.target.value)} placeholder="Write a message…" required /><button className="btn gold"><Send size={16} /></button></form>
        <p style={{ padding: '0 16px 14px', color: 'var(--muted)', fontSize: 12, margin: 0 }}>Realtime via Socket.IO when connected, REST fallback always. WhatsApp click-to-chat and email activate with provider keys.</p>
      </> : <Empty title="Select a conversation" />}</div>
    </div></div></section>;
}
export function Notifications({ toast }) {
  const [items, setItems] = useState([]);
  const load = () => api('/notifications').then(d => setItems(d.items)).catch(e => toast(e.message));
  useEffect(load, []);
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap" style={{ maxWidth: 860 }}>
    <div className="eyebrow">Notification centre</div><h1 style={{ fontSize: 44, margin: '12px 0 24px' }}>Notifications</h1>
    <button className="btn small ghost" style={{ marginBottom: 16 }} onClick={async () => { await api('/notifications/read', { method: 'POST' }); load(); }}>Mark all read</button>
    {items.length ? items.map(n => <div key={n.id} className="card" style={{ padding: 18, marginBottom: 10, opacity: n.read ? .65 : 1 }}><b>{n.title}</b> <span className="badge">{n.kind}</span><p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>{n.body}</p><small>{new Date(n.at).toLocaleString()}</small></div>) : <Empty title="No notifications" />}
    <p style={{ color: 'var(--muted)' }}>In-app notifications are real. Email/SMS/WhatsApp delivery activates when provider keys are configured — nothing is fake-sent.</p>
  </div></section>;
}
