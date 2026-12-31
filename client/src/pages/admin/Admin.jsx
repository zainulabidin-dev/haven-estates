import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Building2, Users, ShieldCheck, Megaphone, FileText, Activity, Settings, BarChart3 } from 'lucide-react';
import { api, crore, priceLabel } from '../../services/api.js';
import { Empty, Loading, Field } from '../../components/common/ui.jsx';

export function AdminDashboard({ user, go, toast }) {
  const [view, setView] = useState('overview');
  const [dash, setDash] = useState(null), [props, setProps] = useState([]), [users, setUsers] = useState([]), [biz, setBiz] = useState(null), [cms, setCms] = useState(null), [audit, setAudit] = useState([]), [health, setHealth] = useState(null);
  const load = async () => {
    const [a, b, c, d, e, f, g] = await Promise.all([api('/admin/dashboard'), api('/admin/properties'), api('/admin/users'), api('/admin/business'), api('/admin/cms'), api('/admin/audit'), api('/admin/health')]);
    setDash(a); setProps(b.items); setUsers(c.items); setBiz(d); setCms(e); setAudit(f.items); setHealth(g);
  };
  useEffect(() => { load().catch(e => toast(e.message)); }, []);
  if (!dash) return <div className="wrap section"><Loading /></div>;
  const act = async fn => { try { await fn(); await load(); } catch (e) { toast(e.message); } };
  const side = [['overview', 'Overview', LayoutDashboard], ['properties', 'Properties & approvals', Building2], ['users', 'Users & roles', Users], ['verification', 'Verification & reports', ShieldCheck], ['business', 'Payments & commissions', BarChart3], ['marketing', 'Campaigns & CMS', Megaphone], ['audit', 'Audit & security', FileText], ['health', 'System health', Activity], ['settings', 'Integrations', Settings]];
  return <div className="dash">
    <aside className="side"><div className="logo"><span className="logo-mark"><Building2 color="#B69A68" size={20} /></span><span><b>HAVEN</b><small>ADMIN CONTROL</small></span></div>
      <h4>{user.name} · {user.role}</h4>
      {side.map(([id, label, Icon]) => <button key={id} className={view === id ? 'on' : ''} onClick={() => setView(id)}><Icon size={17} /> {label}</button>)}
      <h4>Site</h4><button onClick={() => go('home')}><Building2 size={17} /> Public website</button></aside>
    <main className="main">
      <div className="eyebrow">Admin control centre · demo data</div>
      <h1 style={{ fontSize: 40, margin: '10px 0 8px' }}>{side.find(s => s[0] === view)?.[1]}</h1>
      <p style={{ color: 'var(--muted)' }}>{dash.note}</p>
      {view === 'overview' && <>
        <div className="kpis">{Object.entries(dash.kpis).map(([k, v]) => <div key={k} className="card kpi"><span>{k.replace(/([A-Z])/g,' $1')}</span><b>{k.toLowerCase().includes('revenue') || k.toLowerCase().includes('commission') ? crore(v) : v}</b></div>)}</div>
        <div className="grid g2">
          <div className="card" style={{ padding: 24 }}><h3 style={{ fontSize: 24, marginBottom: 16 }}>Listings by city</h3>
            {dash.byCity.map(c => <div key={c.city} style={{ marginBottom: 12 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{c.city}</span><b>{c.count}</b></div><div className="bar"><i style={{ width: (c.count / Math.max(...dash.byCity.map(x => x.count)) * 100) + '%' }} /></div></div>)}</div>
          <div className="card" style={{ padding: 24 }}><h3 style={{ fontSize: 24, marginBottom: 16 }}>Recent activity</h3>
            {dash.recent.map(a => <div key={a.id} style={{ borderBottom: '1px solid var(--line)', padding: '8px 0', fontSize: 13 }}><b>{a.action}</b> · {a.actor} · {a.detail}<br /><small style={{ color: 'var(--muted)' }}>{new Date(a.at).toLocaleString()}</small></div>)}</div>
        </div>
        <a className="btn small ghost" style={{ marginTop: 20 }} href="/api/v1/admin/report.csv">Export listings CSV</a></>}
      {view === 'properties' && <div style={{ overflowX: 'auto' }}><table className="tbl"><thead><tr><th>Property</th><th>Price</th><th>Status</th><th>Verified</th><th>Duplicates</th><th>Actions</th></tr></thead>
        <tbody>{props.map(p => <tr key={p.id}><td><b>{p.title}</b><br /><small style={{ color: 'var(--muted)' }}>{p.area}, {p.city} · {p.agent?.name}</small></td><td>{priceLabel(p)}</td>
          <td><span className="badge gold">{p.status}</span>{p.featured && <span className="badge dark"> featured</span>}</td><td>{p.verified ? '✓ verified' : p.verificationStatus}</td>
          <td>{p.duplicates?.length ? <span className="badge red">{p.duplicates.length} possible</span> : '—'}</td>
          <td><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {p.status === 'pending_approval' && <><button className="chip" onClick={() => act(async () => { await api('/admin/properties/' + p.id, { method: 'PATCH', body: { action: 'approve' } }); toast('Listing approved and published.'); })}>Approve</button>
              <button className="chip" onClick={() => act(async () => { await api('/admin/properties/' + p.id, { method: 'PATCH', body: { action: 'reject', reason: prompt('Reject reason') || 'Guidelines' } }); toast('Listing rejected with reason; seller notified.'); })}>Reject</button></>}
            {!p.verified && <button className="chip" onClick={() => act(async () => { await api('/admin/properties/' + p.id, { method: 'PATCH', body: { action: 'verify' } }); toast('Verification completed — badge now shows.'); })}>Complete verification</button>}
            <button className="chip" onClick={() => act(async () => { await api('/admin/properties/' + p.id, { method: 'PATCH', body: { featured: !p.featured } }); })}>{p.featured ? 'Unfeature' : 'Feature'}</button>
            <button className="chip" onClick={() => go('property', p.id)}>View</button></div></td></tr>)}</tbody></table></div>}
      {view === 'users' && <div style={{ overflowX: 'auto' }}><table className="tbl"><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Verified</th><th>Actions</th></tr></thead>
        <tbody>{users.map(u => <tr key={u.id}><td><b>{u.name}</b><br /><small style={{ color: 'var(--muted)' }}>{u.email}</small></td><td>{u.role}</td><td><span className="badge">{u.status}</span></td><td>{u.verified ? '✓' : '—'}</td>
          <td><div style={{ display: 'flex', gap: 6 }}>
            <button className="chip" onClick={() => act(async () => { await api('/admin/users/' + u.id, { method: 'PATCH', body: { status: u.status === 'suspended' ? 'active' : 'suspended' } }); toast('User status updated.'); })}>{u.status === 'suspended' ? 'Activate' : 'Suspend'}</button>
            <button className="chip" onClick={() => act(async () => { await api('/admin/users/' + u.id, { method: 'PATCH', body: { verified: !u.verified } }); })}>{u.verified ? 'Unverify' : 'Verify'}</button>
            <select className="input" style={{ width: 150, padding: 6 }} value={u.role} onChange={e => act(async () => { await api('/admin/users/' + u.id, { method: 'PATCH', body: { role: e.target.value } }); toast('Role updated (backend RBAC enforced).'); })}>
              {['super_admin', 'admin', 'agent_manager', 'agent', 'seller', 'buyer'].map(r => <option key={r}>{r}</option>)}</select></div></td></tr>)}</tbody></table></div>}
      {view === 'verification' && biz && <>
        <h3 style={{ fontSize: 24, margin: '16px 0' }}>Verification requests</h3>
        {biz.verification.map(v => <div key={v.id} className="card" style={{ padding: 16, marginBottom: 10 }}>{v.subjectType} · {v.subjectId} · <span className="badge gold">{v.status}</span> · docs: {(v.documents || []).join(', ') || 'none'}
          {v.status === 'pending' && <span style={{ float: 'right', display: 'flex', gap: 8 }}>
            <button className="chip" onClick={() => act(async () => { await api('/admin/business/verification/' + v.id, { method: 'PATCH', body: { status: 'verified' } }); toast('Verified — badge applied from workflow state.'); })}>Approve</button>
            <button className="chip" onClick={() => act(async () => { await api('/admin/business/verification/' + v.id, { method: 'PATCH', body: { status: 'rejected' } }); })}>Reject</button></span>}</div>)}
        <h3 style={{ fontSize: 24, margin: '28px 0 16px' }}>Reported listings</h3>
        {biz.reports.length ? biz.reports.map(r => <div key={r.id} className="card" style={{ padding: 16, marginBottom: 10 }}>{r.reason} · {r.status}
          <button className="chip" style={{ float: 'right' }} onClick={() => act(async () => { await api('/admin/business/reports/' + r.id, { method: 'PATCH', body: { status: 'reviewed' } }); })}>Mark reviewed</button></div>) : <Empty title="No reports" />}</>}
      {view === 'business' && biz && <div className="grid g2">
        {[['Payments (records only)', biz.payments, p => `${p.kind} · ${crore(p.amount)} · ${p.status} · ${p.note || ''}`],
          ['Commissions', biz.commissions, c => `${crore(c.amount)} · ${c.status}`],
          ['Subscriptions', biz.subscriptions, s => `${s.plan} · ${crore(s.amount)} · ${s.status}`],
          ['Transactions', biz.transactions, t => `${t.stage} · deposit ${t.depositStatus}${t.refundStatus ? ' · ' + t.refundStatus : ''}`]].map(([title, list, fn]) =>
          <div key={title} className="card" style={{ padding: 22 }}><h3 style={{ fontSize: 22, marginBottom: 12 }}>{title}</h3>
            {list.length ? list.map(x => <div key={x.id} style={{ borderBottom: '1px solid var(--line)', padding: '8px 0', fontSize: 14 }}>{fn(x)}</div>) : <p style={{ color: 'var(--muted)' }}>None yet.</p>}</div>)}
        <p style={{ color: 'var(--muted)' }}>No fake payment success: charges/refunds process only through a verified provider once configured.</p></div>}
      {view === 'marketing' && biz && cms && <Marketing biz={biz} cms={cms} props={props} act={act} toast={toast} />}
      {view === 'audit' && <div>{audit.map(a => <div key={a.id} className="card" style={{ padding: 14, marginBottom: 8, fontSize: 14 }}><b>{a.action}</b> · {a.actor} ({a.role}) · {a.detail}<br /><small style={{ color: 'var(--muted)' }}>{new Date(a.at).toLocaleString()}</small></div>)}</div>}
      {view === 'health' && health && <div className="grid g2">
        <div className="card" style={{ padding: 22 }}><h3 style={{ fontSize: 22 }}>Platform</h3><p>API: {health.api}<br />Database: {health.database}{health.demo ? ' (labelled demo)' : ''}<br />Records: {JSON.stringify(health.records)}<br />Backups: {health.backups}</p>
          {health.jobs.map(j => <p key={j.name}>{j.name}: {j.status}</p>)}</div>
        <Integrations health={health} /></div>}
      {view === 'settings' && health && <Integrations health={health} full />}
    </main></div>;
}
function Integrations({ health, full }) {
  return <div className="card" style={{ padding: 22 }}><h3 style={{ fontSize: 22, marginBottom: 14 }}>External integrations</h3>
    {Object.entries(health.integrations).map(([k, v]) => <div key={k} style={{ borderBottom: '1px solid var(--line)', padding: '10px 0' }}>
      <b style={{ textTransform: 'capitalize' }}>{k}</b> <span className={'badge ' + (v.configured ? 'green' : 'gold')}>{v.configured ? 'configured' : 'configuration required'}</span>
      <div style={{ color: 'var(--muted)', fontSize: 13 }}>Env: {v.env.join(', ')}<br />{v.note}</div></div>)}
    {full && <p style={{ color: 'var(--muted)' }}>Frontend screens and backend abstraction are ready (Zain, 31 Dec 2026). Add keys in Vercel/host env — never in chat — and the provider calls activate.</p>}</div>;
}
function Marketing({ biz, cms, props, act, toast }) {
  const [hero, setHero] = useState(cms.cms.heroSubtitle || ''), [banner, setBanner] = useState(cms.cms.banner || '');
  const [camp, setCamp] = useState({ name: '', propertyId: props[0]?.id || '', budget: 100000 });
  const [post, setPost] = useState({ title: '', category: 'Guides', excerpt: '', body: '', image: 'https://images.pexels.com/photos/1642125/pexels-photo-1642125.jpeg?auto=compress&cs=tinysrgb&w=1600' });
  return <div style={{ display: 'grid', gap: 20 }}>
    <div className="card" style={{ padding: 22 }}><h3 style={{ fontSize: 22, marginBottom: 12 }}>Homepage CMS</h3>
      <Field label="Hero subtitle"><input className="input" value={hero} onChange={e => setHero(e.target.value)} /></Field>
      <Field label="Banner"><input className="input" value={banner} onChange={e => setBanner(e.target.value)} /></Field>
      <button className="btn small gold" style={{ marginTop: 12 }} onClick={() => act(async () => { await api('/admin/cms', { method: 'PATCH', body: { heroSubtitle: hero, banner } }); toast('Homepage content updated.'); })}>Save CMS</button></div>
    <div className="card" style={{ padding: 22 }}><h3 style={{ fontSize: 22, marginBottom: 12 }}>Featured campaigns</h3>
      {biz.campaigns.map(c => <div key={c.id} style={{ borderBottom: '1px solid var(--line)', padding: '8px 0' }}><b>{c.name}</b> · {c.status} · budget {crore(c.budget)} · {c.impressions} impressions · {c.clicks} clicks (demo)</div>)}
      <form style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }} onSubmit={e => { e.preventDefault(); act(async () => { await api('/admin/campaigns', { method: 'POST', body: camp }); toast('Campaign created; property featured.'); }); }}>
        <input className="input" style={{ width: 240 }} required placeholder="Campaign name" value={camp.name} onChange={e => setCamp({ ...camp, name: e.target.value })} />
        <select className="input" style={{ width: 260 }} value={camp.propertyId} onChange={e => setCamp({ ...camp, propertyId: e.target.value })}>{props.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
        <button className="btn small gold">Create campaign</button></form></div>
    <div className="card" style={{ padding: 22 }}><h3 style={{ fontSize: 22, marginBottom: 12 }}>Blog CMS · newsletter {biz.newsletter} subscribers</h3>
      {cms.blog.map(b => <div key={b.id} style={{ borderBottom: '1px solid var(--line)', padding: '8px 0' }}>{b.title} <small style={{ color: 'var(--muted)' }}>{b.category}</small></div>)}
      <form style={{ display: 'grid', gap: 10, marginTop: 14 }} onSubmit={e => { e.preventDefault(); act(async () => { await api('/admin/blog', { method: 'POST', body: post }); toast('Article published.'); }); }}>
        <input className="input" required placeholder="Article title" value={post.title} onChange={e => setPost({ ...post, title: e.target.value })} />
        <input className="input" placeholder="Excerpt" value={post.excerpt} onChange={e => setPost({ ...post, excerpt: e.target.value })} />
        <textarea className="input" rows={3} placeholder="Body" value={post.body} onChange={e => setPost({ ...post, body: e.target.value })} />
        <button className="btn small gold" style={{ justifySelf: 'start' }}>Publish article</button></form>
      <p style={{ color: 'var(--muted)', fontSize: 13 }}>SEO: slugs, sitemap.xml, robots.txt and Open Graph are generated by the server. Email campaigns activate with the email provider.</p></div>
  </div>;
}
