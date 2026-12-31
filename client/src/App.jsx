import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Moon, Sun, Menu, Bell, Scale, Building2 } from 'lucide-react';
import { api } from './services/api.js';
import { Home, Listings, PropertyDetail, MapSearch, Compare, Concierge, Insights, Agents, AgentProfile, BlogCards, Article, Neighborhood, SimplePage } from './pages/public/Public.jsx';
import { Auth, BuyerDashboard, SellerDashboard, AgentDashboard, Messages, Notifications } from './pages/buyer/Portals.jsx';
import { AdminDashboard } from './pages/admin/Admin.jsx';
const Explorer3D = lazy(() => import('./features/ai/Explorer3D.jsx'));

export default function App() {
  const [route, setRoute] = useState({ name: 'home', param: null });
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('haven-theme') || 'light');
  const [toastMsg, setToastMsg] = useState('');
  const [menu, setMenu] = useState(false);
  const [unread, setUnread] = useState(0);
  const toast = useCallback(m => { setToastMsg(String(m)); setTimeout(() => setToastMsg(''), 4200); }, []);
  const go = useCallback((name, param = null) => { setRoute({ name, param }); setMenu(false); window.scrollTo({ top: 0 }); location.hash = name; }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('haven-theme', theme); }, [theme]);
  useEffect(() => { api('/auth/me').then(d => setUser(d.user)).catch(() => {}); }, []);
  useEffect(() => { if (user) api('/notifications').then(d => setUnread(d.unread)).catch(() => {}); }, [user, route]);
  const favs = user?.favourites || [], compare = user?.compareIds || [];
  const refreshUser = async () => { try { setUser((await api('/auth/me')).user); } catch {} };
  const onFav = async id => { if (!user) return go('login'); await api('/me/favourites/' + id, { method: 'POST' }); refreshUser(); };
  const onCompare = async id => { if (!user) return go('login'); try { await api('/me/compare/' + id, { method: 'POST' }); refreshUser(); toast('Comparison updated — open Compare to view side by side.'); } catch (e) { toast(e.message); } };
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); setUser(null); go('home'); toast('Signed out.'); };
  const dashFor = u => !u ? 'login' : ['super_admin', 'admin'].includes(u.role) ? 'admin' : u.role === 'agent' || u.role === 'agent_manager' ? 'agent' : u.role === 'seller' ? 'seller' : 'dashboard';
  const P = { go, user, favs, onFav, compare, onCompare, toast };
  let page;
  switch (route.name) {
    case 'listings': page = <Listings {...P} initial={route.param || {}} />; break;
    case 'property': page = <PropertyDetail {...P} id={route.param} />; break;
    case 'map': page = <MapSearch {...P} initial={route.param || {}} />; break;
    case 'compare': page = <Compare {...P} />; break;
    case 'concierge': page = <Concierge {...P} />; break;
    case 'insights': page = <Insights toast={toast} />; break;
    case 'agents': page = <Agents go={go} />; break;
    case 'agent': page = <AgentProfile {...P} id={route.param} />; break;
    case 'blog': page = <section className="section"><div className="wrap"><div className="eyebrow">Editorial</div><h1 style={{ fontSize: 48, margin: '14px 0 28px' }}>Haven journal</h1><BlogCards go={go} /></div></section>; break;
    case 'article': page = <Article slug={route.param} go={go} />; break;
    case 'neighborhood': page = <Neighborhood n={route.param} go={go} />; break;
    case 'login': case 'register': case 'forgot': case 'reset': page = <Auth mode={route.name} go={go} setUser={setUser} toast={toast} />; break;
    case 'dashboard': page = !user ? <Auth mode="login" go={go} setUser={setUser} toast={toast} /> : ['admin','super_admin'].includes(user.role) ? <AdminDashboard user={user} go={go} toast={toast} /> : ['agent','agent_manager'].includes(user.role) ? <AgentDashboard {...P} /> : user.role === 'seller' ? <SellerDashboard {...P} /> : <BuyerDashboard {...P} setUser={setUser} />; break;
    case 'seller': page = user ? <SellerDashboard {...P} /> : <Auth mode="login" go={go} setUser={setUser} toast={toast} />; break;
    case 'agent-dash': case 'agent': page = route.param && typeof route.param === 'string' && route.name === 'agent' ? <AgentProfile {...P} id={route.param} /> : user ? <AgentDashboard {...P} /> : <Auth mode="login" go={go} setUser={setUser} toast={toast} />; break;
    case 'admin': page = user && ['admin', 'super_admin'].includes(user.role) ? <AdminDashboard user={user} go={go} toast={toast} /> : <div className="wrap section"><h1 style={{ fontSize: 40 }}>Admin access required</h1><p style={{ color: 'var(--muted)' }}>Sign in with an admin demo account (admin@haven.demo).</p><button className="btn gold" onClick={() => go('login')}>Sign in</button></div>; break;
    case 'messages': page = user ? <Messages user={user} go={go} toast={toast} initialProperty={route.param} /> : <Auth mode="login" go={go} setUser={setUser} toast={toast} />; break;
    case 'notifications': page = user ? <Notifications toast={toast} /> : <Auth mode="login" go={go} setUser={setUser} toast={toast} />; break;
    case 'explorer': page = <section className="section dark-sec"><div className="wrap"><div className="eyebrow">Interactive 3D explorer</div>
      <h1 style={{ fontSize: 48, margin: '14px 0 8px' }}>Architecture, layer by layer.</h1>
      <p style={{ color: '#CFC7B4', maxWidth: 680 }}>A schematic massing model with exploded-view control. Real property 3D assets and 360° tours activate when uploaded — nothing is faked.</p>
      <Suspense fallback={<p>Loading 3D explorer…</p>}><Explorer3D /></Suspense></div></section>; break;
    case 'about': case 'contact': case 'faq': case 'privacy': case 'terms': case 'cookies': case 'data': case 'guidelines':
      page = <SimplePage kind={route.name} go={go} toast={toast} />; break;
    default: page = <Home {...P} />;
  }
  const nav = [['Buy', () => go('listings', { purpose: 'buy' })], ['Rent', () => go('listings', { purpose: 'rent' })], ['Luxury', () => go('listings', { luxury: 'true' })], ['Map', () => go('map')], ['Agents', () => go('agents')], ['Insights', () => go('insights')], ['Journal', () => go('blog')]];
  return <>
    <header className="nav"><div className="wrap nav-in">
      <button className="logo" style={{ background: 'none', border: 0, color: 'inherit' }} onClick={() => go('home')}>
        <span className="logo-mark"><Building2 color="#B69A68" size={20} /></span>
        <span style={{ textAlign: 'left' }}><b>HAVEN ESTATES</b><small>DISCOVER POSSIBILITY</small></span></button>
      <nav className={'nav-links' + (menu ? ' open' : '')}>{nav.map(([label, fn]) => <button key={label} onClick={fn}>{label}</button>)}</nav>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginLeft: 'auto' }}>
        <button className="icon-btn hide-mobile" aria-label="Compare" onClick={() => go('compare')}><Scale size={18} />{compare.length > 0 && <span className="dot" />}</button>
        {user && <button className="icon-btn" aria-label="Notifications" onClick={() => go('notifications')}><Bell size={18} />{unread > 0 && <span className="dot" />}</button>}
        <button className="icon-btn" aria-label="Toggle theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
        {user ? <><button className="btn small" onClick={() => go(dashFor(user) === 'agent' ? 'agent-dash' : dashFor(user))}>{user.name.split(' ')[0]} · Dashboard</button>
          <button className="btn small ghost" onClick={logout}>Sign out</button></>
          : <><button className="btn small ghost" onClick={() => go('login')}>Sign in</button><button className="btn small gold hide-mobile" onClick={() => go('register')}>Join Haven</button></>}
        <button className="icon-btn burger" aria-label="Menu" onClick={() => setMenu(!menu)}><Menu size={18} /></button>
      </div>
    </div></header>
    <main>{page}</main>
    {route.name === 'home' && <section className="section dark-sec"><div className="wrap">
      <div className="eyebrow">Signature experience</div>
      <h2 style={{ fontSize: 'clamp(32px,4vw,48px)', margin: '14px 0 8px' }}>Explore architecture in 3D.</h2>
      <p style={{ color: '#CFC7B4', maxWidth: 640 }}>Layered massing, exploded view, drag to orbit — a schematic explorer, labelled honestly until real property assets are uploaded.</p>
      <Suspense fallback={<p>Loading 3D explorer…</p>}><Explorer3D /></Suspense>
    </div></section>}
    <footer className="footer"><div className="wrap">
      <div className="grid g4">
        <div><div className="logo"><span className="logo-mark"><Building2 color="#B69A68" size={20} /></span><span><b style={{ color: '#F5F2EC' }}>HAVEN ESTATES</b><small>DISCOVER POSSIBILITY</small></span></div>
          <p style={{ fontSize: 14 }}>Premium real estate ecosystem. Demo listings are fictional and labelled until production inventory is connected.</p></div>
        <div><h4>Discover</h4>{[['Buy', { purpose: 'buy' }], ['Rent', { purpose: 'rent' }], ['Commercial', { type: 'Commercial' }], ['Luxury collection', { luxury: 'true' }], ['New developments', { q: 'New Development' }]].map(([l, f]) => <button key={l} onClick={() => go('listings', f)}>{l}</button>)}
          <button onClick={() => go('map')}>Map search</button><button onClick={() => go('explorer')}>3D explorer</button></div>
        <div><h4>Company</h4>{[['About', 'about'], ['Agents', 'agents'], ['Journal', 'blog'], ['Market insights', 'insights'], ['AI Concierge', 'concierge'], ['Contact', 'contact'], ['FAQ', 'faq']].map(([l, r]) => <button key={r} onClick={() => go(r)}>{l}</button>)}</div>
        <div><h4>Legal</h4>{[['Privacy Policy', 'privacy'], ['Terms & Conditions', 'terms'], ['Cookie Policy', 'cookies'], ['Data Protection', 'data'], ['Listing Guidelines', 'guidelines']].map(([l, r]) => <button key={r} onClick={() => go(r)}>{l}</button>)}</div>
      </div>
      <div style={{ borderTop: '1px solid #34382F', marginTop: 40, paddingTop: 20, fontSize: 13, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <span>© 2026 Haven Estates · Demo deployment</span><span>Photography: Pexels · Maps: OpenStreetMap contributors</span></div>
    </div></footer>
    {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
  </>;
}
