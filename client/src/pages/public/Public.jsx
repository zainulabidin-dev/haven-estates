import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, MapPin, ArrowRight, BedDouble, Bath, Maximize, Car, BadgeCheck, Heart, Scale, Share2, Flag, Calendar, Calculator, Sparkles, Send, X, ChevronLeft, ChevronRight, ShieldCheck, TrendingUp, KeyRound, Building2, Home as HomeIcon } from 'lucide-react';
import { api, crore, priceLabel } from '../../services/api.js';
import { PropertyCard, Reveal, Empty, Loading, Field, Modal } from '../../components/common/ui.jsx';

export function Home({ go, user, favs, onFav, compare, onCompare, toast }) {
  const [q, setQ] = useState(''), [city, setCity] = useState(''), [purpose, setPurpose] = useState('buy'), [type, setType] = useState('');
  const [data, setData] = useState(null), [cms, setCms] = useState(null), [stats, setStats] = useState(null), [email, setEmail] = useState('');
  useEffect(() => { api('/properties?per=24&sort=featured').then(setData).catch(() => setData({ items: [] })); api('/cms').then(setCms).catch(() => {}); api('/stats/public').then(setStats).catch(() => {}); }, []);
  const items = data?.items || [];
  const featured = items.filter(p => p.featured).slice(0, 6), luxury = items.filter(p => p.luxury).slice(0, 3), newest = [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3), trending = [...items].sort((a, b) => b.views - a.views).slice(0, 3);
  const search = () => go('listings', { q, city, purpose, type });
  const cards = list => <div className="grid g3">{list.map(p => <PropertyCard key={p.id} p={p} go={go} fav={favs.includes(p.id)} onFav={onFav} compare={compare.includes(p.id)} onCompare={onCompare} />)}</div>;
  return <>
    <section className="hero">
      <img className="bg" src="https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Modern luxury villa at dusk" />
      <div className="wrap hero-in">
        <div className="eyebrow" style={{ color: '#D8C49A' }}>Haven Estates · Premium Real Estate Ecosystem</div>
        <h1>Discover more than property. <em>Discover possibility.</em></h1>
        <p className="sub">{cms?.cms?.heroSubtitle || 'Verified luxury homes, intelligent search and agents who answer.'}</p>
        <div className="glass searchbar" role="search">
          <div><label>Search area, city or home</label><input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()} placeholder="DHA, Clifton, villa…" /></div>
          <div><label>City</label><select value={city} onChange={e => setCity(e.target.value)}><option value="">All cities</option>{['Lahore', 'Karachi', 'Islamabad', 'Faisalabad'].map(c => <option key={c}>{c}</option>)}</select></div>
          <div><label>I want to</label><select value={purpose} onChange={e => setPurpose(e.target.value)}><option value="buy">Buy</option><option value="rent">Rent</option></select></div>
          <div><label>Type</label><select value={type} onChange={e => setType(e.target.value)}><option value="">All types</option>{['House', 'Apartment', 'Villa', 'Penthouse', 'Plot', 'Commercial'].map(c => <option key={c}>{c}</option>)}</select></div>
          <button className="btn gold go" onClick={search}><Search size={17} /> Search</button>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
          <button className="btn gold" onClick={() => go('concierge')}><Sparkles size={16} /> Ask the AI Concierge</button>
          <button className="btn ghost" style={{ color: '#F5F2EC', borderColor: 'rgba(245,242,236,.4)' }} onClick={() => go('map')}>Explore on map <ArrowRight size={16} /></button>
        </div>
        {stats && <div className="hero-stats"><div><b>{stats.listings}</b><span>Demo listings</span></div><div><b>{stats.verified}</b><span>Verified</span></div><div><b>{stats.cities}</b><span>Cities</span></div><div><b>{stats.agents}</b><span>Premium agents</span></div></div>}
        <p style={{ color: '#CFC7B4', fontSize: 12, marginTop: 16 }}>{cms?.cms?.banner}</p>
      </div>
    </section>

    <section className="section"><div className="wrap">
      <Reveal><div className="sec-head"><div><div className="eyebrow">Featured collection</div><h2>Homes with presence.</h2><p>Hand-selected demo listings, each with verification status shown honestly.</p></div><button className="btn ghost" onClick={() => go('listings', {})}>View all homes <ArrowRight size={16} /></button></div></Reveal>
      {!data ? <Loading /> : cards(featured)}
    </div></section>

    <section className="section alt"><div className="wrap">
      <Reveal><div className="sec-head"><div><div className="eyebrow">Explore by location</div><h2>Neighbourhoods, considered.</h2></div></div></Reveal>
      <div className="grid g4">{(cms?.neighborhoods || []).map(n => <div key={n.id} className="loc-card" onClick={() => go('neighborhood', n)}>
        <img src={n.image} alt={n.name} loading="lazy" /><div className="cap"><span className="badge gold">{n.city}</span><h3>{n.name}</h3><p style={{ margin: '6px 0 0', fontSize: 13 }}>{n.summary}</p></div></div>)}</div>
      <div className="grid g3" style={{ marginTop: 24 }}>
        {[['Buy', 'Houses, villas and apartments for sale', HomeIcon, { purpose: 'buy' }], ['Rent', 'Furnished homes and penthouses to let', KeyRound, { purpose: 'rent' }], ['Commercial', 'Offices, retail and investment assets', Building2, { type: 'Commercial' }]].map(([t, d, Icon, f]) =>
          <button key={t} className="card" style={{ padding: 28, textAlign: 'left' }} onClick={() => go('listings', f)}><Icon size={26} color="var(--accent-d)" /><h3 style={{ fontSize: 26, margin: '14px 0 6px' }}>{t}</h3><p style={{ color: 'var(--muted)', margin: 0 }}>{d}</p></button>)}
      </div>
    </div></section>

    <section className="section dark-sec"><div className="wrap split">
      <Reveal><img className="tall" src="https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Luxury penthouse interior" loading="lazy" /></Reveal>
      <Reveal><div className="eyebrow">Exclusive luxury collection</div>
        <h2 style={{ fontSize: 'clamp(34px,4vw,52px)', margin: '16px 0' }}>Quiet luxury, <em style={{ color: 'var(--accent)' }}>verified</em> in person.</h2>
        <p style={{ color: '#CFC7B4' }}>Every Haven verified badge is earned through document review — never bought, never assumed. Explore the collection, compare homes side by side, and book a viewing in one flow.</p>
        <div style={{ display: 'grid', gap: 14, margin: '24px 0' }}>{luxury.map(p => <button key={p.id} onClick={() => go('property', p.id)} style={{ display: 'flex', justifyContent: 'space-between', background: 'none', border: 0, borderBottom: '1px solid #34382F', color: 'inherit', padding: '12px 0', textAlign: 'left' }}><span>{p.title}<br /><small style={{ color: '#A8A49A' }}>{p.area}, {p.city}</small></span><b className="serif">{priceLabel(p)}</b></button>)}</div>
        <button className="btn gold" onClick={() => go('listings', { luxury: 'true' })}>Enter the luxury collection</button></Reveal>
    </div></section>

    <section className="section"><div className="wrap">
      <Reveal><div className="sec-head"><div><div className="eyebrow">New & trending</div><h2>Fresh to the market.</h2></div></div></Reveal>
      {!data ? <Loading /> : cards([...newest, ...trending].filter((p, i, a) => a.findIndex(x => x.id === p.id) === i).slice(0, 6))}
    </div></section>

    <Agents go={go} compact />
    <section className="section alt"><div className="wrap split">
      <Reveal><div className="eyebrow">Investment studio</div><h2 style={{ fontSize: 44, margin: '16px 0' }}>Numbers before narratives.</h2>
        <p style={{ color: 'var(--muted)' }}>Rental yield, ROI and mortgage scenarios computed from your own assumptions — labelled estimates, never guaranteed returns.</p>
        <button className="btn" onClick={() => go('insights')}><Calculator size={16} /> Open calculators</button></Reveal>
      <Reveal><img className="tall" src="https://images.pexels.com/photos/936722/pexels-photo-936722.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Commercial towers" loading="lazy" /></Reveal>
    </div></section>

    <section className="section"><div className="wrap">
      <Reveal><div className="sec-head"><div><div className="eyebrow">Editorial</div><h2>Stories & market insight.</h2></div><button className="btn ghost" onClick={() => go('blog')}>All articles</button></div></Reveal>
      <BlogCards go={go} />
      <div className="grid g2" style={{ marginTop: 40 }}>
        {(cms?.testimonials || []).map(t => <blockquote key={t.id} className="card" style={{ padding: 28, margin: 0 }}><p className="serif" style={{ fontSize: 22 }}>“{t.text}”</p><footer style={{ color: 'var(--muted)' }}>{t.name} · {'★'.repeat(t.rating)}</footer></blockquote>)}
      </div>
      {(cms?.openHouses || []).map(o => <div key={o.id} className="card" style={{ padding: 24, marginTop: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div><span className="badge gold">Open house</span><h3 style={{ fontSize: 24, marginTop: 8 }}>{o.property?.title}</h3><p style={{ color: 'var(--muted)', margin: 0 }}>{o.date} · {o.time} · {o.note}</p></div>
        <button className="btn" onClick={() => go('property', o.propertyId)}>View home</button></div>)}
      <div className="card" style={{ padding: 36, marginTop: 24, display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div><h3 style={{ fontSize: 28 }}>The Haven letter</h3><p style={{ color: 'var(--muted)', margin: '6px 0 0' }}>New verified homes and market notes, monthly.</p></div>
        <form style={{ display: 'flex', gap: 10, flex: 1, minWidth: 280 }} onSubmit={async e => { e.preventDefault(); try { const r = await api('/newsletter', { method: 'POST', body: { email } }); toast(r.message); setEmail(''); } catch (err) { toast(err.message); } }}>
          <input className="input" type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} /><button className="btn gold">Subscribe</button></form>
      </div>
    </div></section>
  </>;
}

export function Agents({ go, compact }) {
  const [agents, setAgents] = useState([]);
  useEffect(() => { api('/agents').then(d => setAgents(d.items)).catch(() => {}); }, []);
  return <section className="section"><div className="wrap">
    <Reveal><div className="sec-head"><div><div className="eyebrow">Premium agents</div><h2>People who answer.</h2></div>{compact && <button className="btn ghost" onClick={() => go('agents')}>All agents</button>}</div></Reveal>
    <div className="grid g3">{agents.slice(0, compact ? 3 : 12).map(a => <div key={a.id} className="card agent-card">
      <div className="avatar">{a.name.split(' ').map(x => x[0]).join('')}</div>
      <h3 style={{ fontSize: 24, margin: '16px 0 4px' }}>{a.name} {a.verified && <BadgeCheck size={18} color="var(--success)" />}</h3>
      <p style={{ color: 'var(--muted)', margin: 0 }}>{a.city} · ★ {a.rating} · {a.deals} deals · {a.listings} listings (demo)</p>
      <button className="btn ghost small" style={{ marginTop: 16 }} onClick={() => go('agent', a.id)}>View profile</button></div>)}</div>
  </div></section>;
}
export function AgentProfile({ id, go, favs, onFav, compare, onCompare }) {
  const [d, setD] = useState(null);
  useEffect(() => { api('/agents/' + id).then(setD).catch(() => setD({})); }, [id]);
  if (!d) return <div className="wrap section"><Loading /></div>;
  if (!d.agent) return <div className="wrap section"><Empty title="Agent not found" /></div>;
  return <section className="section"><div className="wrap">
    <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}><div className="avatar" style={{ width: 88, height: 88, fontSize: 32 }}>{d.agent.name.split(' ').map(x => x[0]).join('')}</div>
      <div><div className="eyebrow">{d.agent.city} · Verified agent</div><h1 style={{ fontSize: 44 }}>{d.agent.name}</h1><p style={{ color: 'var(--muted)' }}>★ {d.agent.rating} · {d.agent.deals} completed deals (demo profile)</p></div></div>
    <p style={{ maxWidth: 720, margin: '28px 0' }}>{d.agent.bio}</p>
    <h2 style={{ fontSize: 32, marginBottom: 24 }}>Current listings</h2>
    {d.listings.length ? <div className="grid g3">{d.listings.map(p => <PropertyCard key={p.id} p={p} go={go} fav={favs.includes(p.id)} onFav={onFav} compare={compare.includes(p.id)} onCompare={onCompare} />)}</div> : <Empty title="No live listings" />}
  </div></section>;
}

const FILTERS = { q: '', city: '', area: '', type: '', purpose: '', minPrice: '', maxPrice: '', bedrooms: '', bathrooms: '', minArea: '', furnishing: '', verified: '', luxury: '', sort: 'featured' };
export function Listings({ go, initial = {}, user, favs, onFav, compare, onCompare, toast }) {
  const [f, setF] = useState({ ...FILTERS, ...initial });
  const [data, setData] = useState(null), [layout, setLayout] = useState('grid'), [sugg, setSugg] = useState([]), [recent, setRecent] = useState(() => JSON.parse(localStorage.getItem('haven-recent-searches') || '[]'));
  const load = () => { const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v !== '' && v != null)); api('/properties?per=24&' + qs).then(setData).catch(e => toast(e.message)); };
  useEffect(load, [JSON.stringify(f)]);
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const chips = Object.entries(f).filter(([k, v]) => v && !['sort'].includes(k));
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="eyebrow">Property discovery</div>
    <h1 style={{ fontSize: 'clamp(36px,5vw,56px)', margin: '14px 0 8px' }}>{f.purpose === 'rent' ? 'Homes to rent' : f.type === 'Commercial' ? 'Commercial property' : f.luxury ? 'Luxury collection' : 'Homes for sale'}</h1>
    <p style={{ color: 'var(--muted)' }}>{data ? `${data.total} demo listings match` : 'Searching…'} · verification badges reflect the Haven workflow state.</p>
    <div className="card" style={{ padding: 20, margin: '24px 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14 }}>
      <div style={{ position: 'relative' }}><Field label="Search"><input className="input" value={f.q} placeholder="Area, title…" onChange={async e => { set('q', e.target.value); if (e.target.value.length > 1) setSugg((await api('/properties/suggest?q=' + encodeURIComponent(e.target.value))).suggestions); else setSugg([]); }} /></Field>
        {sugg.length > 0 && <div className="card" style={{ position: 'absolute', zIndex: 5, width: '100%', padding: 8 }}>{sugg.map(s => <button key={s} className="chip" style={{ margin: 3 }} onClick={() => { set('q', s); setSugg([]); const r = [s, ...recent.filter(x => x !== s)].slice(0, 5); setRecent(r); localStorage.setItem('haven-recent-searches', JSON.stringify(r)); }}>{s}</button>)}</div>}</div>
      <Field label="City"><select className="input" value={f.city} onChange={e => set('city', e.target.value)}><option value="">All</option>{['Lahore', 'Karachi', 'Islamabad', 'Faisalabad'].map(c => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Purpose"><select className="input" value={f.purpose} onChange={e => set('purpose', e.target.value)}><option value="">Buy + rent</option><option value="buy">Buy</option><option value="rent">Rent</option></select></Field>
      <Field label="Type"><select className="input" value={f.type} onChange={e => set('type', e.target.value)}><option value="">All</option>{['House', 'Apartment', 'Villa', 'Penthouse', 'Plot', 'Commercial'].map(c => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Max price (PKR)"><input className="input" type="number" value={f.maxPrice} onChange={e => set('maxPrice', e.target.value)} placeholder="60000000" /></Field>
      <Field label="Bedrooms"><select className="input" value={f.bedrooms} onChange={e => set('bedrooms', e.target.value)}><option value="">Any</option>{[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}+</option>)}</select></Field>
      <Field label="Furnishing"><select className="input" value={f.furnishing} onChange={e => set('furnishing', e.target.value)}><option value="">Any</option>{['Furnished', 'Semi-furnished', 'Unfurnished'].map(c => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Sort"><select className="input" value={f.sort} onChange={e => set('sort', e.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="trending">Trending</option><option value="price-asc">Price ↑</option><option value="price-desc">Price ↓</option></select></Field>
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 20 }}>
      <button className={'chip' + (f.verified ? ' on' : '')} onClick={() => set('verified', f.verified ? '' : 'true')}><BadgeCheck size={14} /> Verified only</button>
      <button className={'chip' + (f.luxury ? ' on' : '')} onClick={() => set('luxury', f.luxury ? '' : 'true')}>Luxury</button>
      {chips.map(([k, v]) => <span key={k} className="chip on">{k}: {v} <X size={13} onClick={() => set(k, '')} /></span>)}
      {chips.length > 0 && <button className="chip" onClick={() => setF(FILTERS)}>Clear all</button>}
      {recent.length > 0 && <span style={{ color: 'var(--muted)', fontSize: 13 }}>Recent: {recent.map(r => <button key={r} className="chip" style={{ marginLeft: 6 }} onClick={() => set('q', r)}>{r}</button>)}</span>}
      <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
        <button className={'chip' + (layout === 'grid' ? ' on' : '')} onClick={() => setLayout('grid')}>Grid</button>
        <button className={'chip' + (layout === 'list' ? ' on' : '')} onClick={() => setLayout('list')}>List</button>
        <button className="chip" onClick={() => go('map', f)}>Map view</button>
        {user && <button className="btn small gold" onClick={async () => { await api('/me/saved-searches', { method: 'POST', body: { name: `${f.city || 'All cities'} ${f.type || 'homes'}`, filters: f } }); toast('Search saved with alerts in your dashboard.'); }}>Save search + alert</button>}
      </span>
    </div>
    {!data ? <Loading /> : data.items.length === 0 ? <Empty title="No homes match those filters" body="Widen the budget or clear a filter — or ask the AI Concierge in plain words." /> :
      <div className="grid" style={{ gridTemplateColumns: layout === 'grid' ? undefined : '1fr' }} ><div className={layout === 'grid' ? 'grid g3' : 'grid'} style={layout === 'list' ? { maxWidth: 760 } : {}}>
        {data.items.map(p => <PropertyCard key={p.id} p={p} go={go} fav={favs.includes(p.id)} onFav={onFav} compare={compare.includes(p.id)} onCompare={onCompare} />)}</div></div>}
  </div></section>;
}

export function PropertyDetail({ id, go, user, favs, onFav, compare, onCompare, toast }) {
  const [d, setD] = useState(null), [light, setLight] = useState(-1), [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: '', message: '', consent: true });
  const [view, setView] = useState({ date: '2027-01-04', time: '11:00' }), [offer, setOffer] = useState('');
  const [mort, setMort] = useState(null);
  useEffect(() => { api('/properties/' + id).then(x => { setD(x); setOffer(Math.round(x.property.price * .95)); api('/calc/mortgage', { method: 'POST', body: { price: x.property.price } }).then(setMort); }).catch(e => toast(e.message)); }, [id]);
  if (!d) return <div className="wrap section"><Loading /></div>;
  const p = d.property;
  const act = async fn => { try { toast(await fn()); setModal(null); } catch (e) { toast(e.message); } };
  return <section className="section" style={{ paddingTop: 40 }}><div className="wrap">
    <button className="chip" onClick={() => go('listings', {})}><ChevronLeft size={14} /> All homes</button>
    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, margin: '20px 0' }}>
      <div><div className="eyebrow">{p.type} · {p.purpose === 'rent' ? 'For rent' : 'For sale'} {p.verified && '· Verified'}</div>
        <h1 style={{ fontSize: 'clamp(34px,5vw,56px)', marginTop: 10 }}>{p.title}</h1>
        <p className="loc" style={{ color: 'var(--muted)' }}><MapPin size={15} /> {p.area}, {p.city} · Demo listing</p></div>
      <div style={{ textAlign: 'right' }}><div className="serif" style={{ fontSize: 36 }}>{priceLabel(p)}</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button className="icon-btn" aria-label="Favourite" onClick={() => onFav(p.id)}><Heart size={18} fill={favs.includes(p.id) ? 'currentColor' : 'none'} /></button>
          <button className="icon-btn" aria-label="Compare" onClick={() => onCompare(p.id)}><Scale size={18} /></button>
          <button className="icon-btn" aria-label="Share" onClick={() => { navigator.clipboard?.writeText(location.href); toast('Link copied to clipboard.'); }}><Share2 size={18} /></button>
          <button className="icon-btn" aria-label="Report" onClick={() => user ? setModal('report') : go('login')}><Flag size={18} /></button>
        </div></div>
    </div>
    <div className="gallery">
      <img src={p.images[0]} alt={p.title} style={{ height: 520, width: '100%' }} onClick={() => setLight(0)} />
      <div className="thumbs">{p.images.slice(1, 3).map((src, i) => <img key={src + i} src={src} alt={`${p.title} interior`} onClick={() => setLight(i + 1)} />)}</div>
    </div>
    <p style={{ color: 'var(--muted)', fontSize: 13 }}>Gallery: Pexels photography (demo). {p.video ? '' : 'Property video / 360° tour: available when real assets are uploaded — elegant fallback shown, nothing faked.'}</p>
    <div className="split" style={{ alignItems: 'start', marginTop: 32 }}>
      <div>
        <div className="facts" style={{ fontSize: 15, border: 0, padding: 0 }}>
          {p.bedrooms > 0 && <span><BedDouble size={18} /> {p.bedrooms} bedrooms</span>}{p.bathrooms > 0 && <span><Bath size={18} /> {p.bathrooms} bathrooms</span>}
          <span><Maximize size={18} /> {p.areaSqft.toLocaleString()} sq ft</span><span><Car size={18} /> {p.parking} parking</span>
          <span>{p.furnishing}</span><span>{p.construction}</span>
        </div>
        <h2 style={{ fontSize: 32, margin: '32px 0 12px' }}>About this home</h2><p>{p.description}</p>
        <h3 style={{ fontSize: 24, margin: '28px 0 12px' }}>Amenities</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{p.amenities.map(a => <span key={a} className="chip">{a}</span>)}</div>
        <h3 style={{ fontSize: 24, margin: '28px 0 12px' }}>Floor plan (schematic)</h3>
        <div className="card" style={{ padding: 20 }}>{p.floorPlan.rooms.length ? p.floorPlan.rooms.map(r => <div key={r.name} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', padding: '10px 0' }}><span>{r.name}</span><b>{r.size}</b></div>) : <p style={{ color: 'var(--muted)' }}>Floor plan upload pending from the listing agent.</p>}</div>
        <h3 style={{ fontSize: 24, margin: '28px 0 12px' }}>Price history</h3>
        {p.priceHistory.map(h => <div key={h.at} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', padding: '8px 0' }}><span>{h.at}</span><b>{crore(h.price)}</b></div>)}
        <h3 style={{ fontSize: 24, margin: '28px 0 12px' }}>Location & neighbourhood</h3>
        <MiniMap p={p} />
        {d.nearby.map(n => <p key={n.id} style={{ color: 'var(--muted)' }}>{n.name}: {n.schools} schools · {n.hospitals} hospitals · {n.parks} parks · {n.transit} (demo neighbourhood data)</p>)}
        <h3 style={{ fontSize: 24, margin: '28px 0 12px' }}>Haven valuation estimate</h3>
        <div className="card" style={{ padding: 20 }}>{d.valuation.estimate ? <><b className="serif" style={{ fontSize: 28 }}>{crore(d.valuation.low)} – {crore(d.valuation.high)}</b><p style={{ color: 'var(--muted)' }}>Confidence: {d.valuation.confidence}. {d.valuation.basis}</p></> : <p>{d.valuation.basis}</p>}</div>
      </div>
      <aside className="card" style={{ padding: 28, position: 'sticky', top: 96 }}>
        {p.agent && <><div className="avatar">{p.agent.name.split(' ').map(x => x[0]).join('')}</div>
          <h3 style={{ fontSize: 24, margin: '14px 0 2px' }}>{p.agent.name} {p.agent.verified && <BadgeCheck size={17} color="var(--success)" />}</h3>
          <p style={{ color: 'var(--muted)', margin: 0 }}>★ {p.agent.rating} · {p.agent.city}</p></>}
        <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
          <button className="btn gold" onClick={() => user ? setModal('viewing') : go('login')}><Calendar size={16} /> Book a viewing</button>
          <button className="btn" onClick={() => setModal('inquiry')}>Send inquiry</button>
          <button className="btn ghost" onClick={() => user ? setModal('offer') : go('login')}>Make an offer</button>
          <button className="btn ghost" onClick={() => user ? go('messages', p) : go('login')}>Message agent</button>
        </div>
        {mort && p.purpose === 'buy' && <div style={{ borderTop: '1px solid var(--line)', marginTop: 20, paddingTop: 16 }}>
          <b>Mortgage estimate</b><p style={{ color: 'var(--muted)', margin: '6px 0' }}>20% down, 14%, 20 yrs → <b style={{ color: 'var(--ink)' }}>{crore(mort.monthly)}/month</b>. {mort.basis}</p>
          <button className="chip" onClick={() => go('insights')}>Full calculator</button></div>}
        <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 16 }}><ShieldCheck size={14} /> Ownership documents are authorised-access only and never exposed publicly. Verification: {p.verificationStatus}.</p>
      </aside>
    </div>
    <h2 style={{ fontSize: 34, margin: '64px 0 24px' }}>Similar homes</h2>
    <div className="grid g3">{d.similar.slice(0, 3).map(x => <PropertyCard key={x.id} p={x} go={go} fav={favs.includes(x.id)} onFav={onFav} compare={compare.includes(x.id)} onCompare={onCompare} />)}</div>
    {light >= 0 && <div className="lightbox" onClick={() => setLight(-1)}>
      <button className="icon-btn" style={{ position: 'absolute', left: 20 }} onClick={e => { e.stopPropagation(); setLight((light - 1 + p.images.length) % p.images.length); }}><ChevronLeft /></button>
      <img src={p.images[light]} alt={p.title} />
      <button className="icon-btn" style={{ position: 'absolute', right: 20 }} onClick={e => { e.stopPropagation(); setLight((light + 1) % p.images.length); }}><ChevronRight /></button></div>}
    {modal === 'inquiry' && <Modal title="Send inquiry" onClose={() => setModal(null)}>
      <form style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); act(async () => (await api(`/properties/${p.id}/inquiry`, { method: 'POST', body: form })).message); }}>
        <Field label="Name"><input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Phone"><input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></Field>
        <Field label="Message"><textarea className="input" rows={4} required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></Field>
        <label style={{ fontSize: 13 }}><input type="checkbox" checked={form.consent} onChange={e => setForm({ ...form, consent: e.target.checked })} /> I consent to Haven storing this inquiry for the agent.</label>
        <button className="btn gold">Send inquiry</button></form></Modal>}
    {modal === 'viewing' && <Modal title="Book a viewing" onClose={() => setModal(null)}>
      <form style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); act(async () => { await api('/appointments', { method: 'POST', body: { propertyId: p.id, ...view } }); return 'Viewing requested — agent notified in-app. Track it in your dashboard.'; }); }}>
        <Field label="Date"><input className="input" type="date" required value={view.date} onChange={e => setView({ ...view, date: e.target.value })} /></Field>
        <Field label="Time"><select className="input" value={view.time} onChange={e => setView({ ...view, time: e.target.value })}>{['10:00', '11:00', '12:00', '15:00', '17:00'].map(t => <option key={t}>{t}</option>)}</select></Field>
        <button className="btn gold">Request viewing</button></form></Modal>}
    {modal === 'offer' && <Modal title="Make an offer" onClose={() => setModal(null)}>
      <form style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); act(async () => { await api('/offers', { method: 'POST', body: { propertyId: p.id, amount: +offer } }); return 'Offer submitted. Negotiation history lives in your dashboard.'; }); }}>
        <p style={{ color: 'var(--muted)', margin: 0 }}>Asking {priceLabel(p)}. Offers are records for negotiation — no payment is taken here.</p>
        <Field label="Offer amount (PKR)"><input className="input" type="number" required value={offer} onChange={e => setOffer(e.target.value)} /></Field>
        <button className="btn gold">Submit offer</button></form></Modal>}
    {modal === 'report' && <Modal title="Report this listing" onClose={() => setModal(null)}>
      <form style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); act(async () => { await api(`/properties/${p.id}/report`, { method: 'POST', body: { reason: form.message } }); return 'Report filed for admin review. Legitimate listings are never auto-deleted.'; }); }}>
        <Field label="Reason"><textarea className="input" rows={3} required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></Field>
        <button className="btn">File report</button></form></Modal>}
  </div></section>;
}
function MiniMap({ p }) {
  const ref = useRef();
  useEffect(() => {
    let map;
    import('leaflet').then(async L => {
      await import('leaflet/dist/leaflet.css');
      if (!ref.current) return;
      map = L.map(ref.current).setView([p.lat, p.lng], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);
      L.marker([p.lat, p.lng]).addTo(map).bindPopup(`${p.title}<br>${p.area}, ${p.city}`).openPopup();
    }).catch(() => {});
    return () => map?.remove();
  }, [p.id]);
  return <div ref={ref} className="mapbox" style={{ height: 340 }} aria-label="Property location map" />;
}
export function MapSearch({ go, initial = {}, toast }) {
  const [items, setItems] = useState([]), [city, setCity] = useState(initial.city || ''), [purpose, setPurpose] = useState(initial.purpose || '');
  const ref = useRef(), mapRef = useRef();
  useEffect(() => { api(`/properties?per=24&city=${city}&purpose=${purpose}`).then(d => setItems(d.items)).catch(e => toast(e.message)); }, [city, purpose]);
  useEffect(() => {
    if (!items.length) return;
    let cancelled = false;
    import('leaflet').then(async L => {
      await import('leaflet/dist/leaflet.css');
      if (cancelled || !ref.current) return;
      if (mapRef.current) mapRef.current.remove();
      const map = L.map(ref.current).setView([items[0].lat, items[0].lng], 6);
      mapRef.current = map;
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);
      const bounds = [];
      for (const p of items) {
        bounds.push([p.lat, p.lng]);
        const icon = L.divIcon({ className: '', html: `<div class="price-pin">${crore(p.price).replace('PKR ', '')}</div>`, iconSize: [70, 24] });
        L.marker([p.lat, p.lng], { icon }).addTo(map).bindPopup(`<b>${p.title}</b><br>${p.area}, ${p.city}<br>${priceLabel(p)}`);
      }
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [40, 40] });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [items]);
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="eyebrow">Map search</div><h1 style={{ fontSize: 48, margin: '14px 0' }}>Homes, on the map.</h1>
    <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
      <select className="input" style={{ width: 200 }} value={city} onChange={e => setCity(e.target.value)}><option value="">All cities</option>{['Lahore', 'Karachi', 'Islamabad', 'Faisalabad'].map(c => <option key={c}>{c}</option>)}</select>
      <select className="input" style={{ width: 200 }} value={purpose} onChange={e => setPurpose(e.target.value)}><option value="">Buy + rent</option><option value="buy">Buy</option><option value="rent">Rent</option></select>
      <span style={{ color: 'var(--muted)' }}>{items.length} price pins · Leaflet + OpenStreetMap (tiles need internet)</span></div>
    <div className="split" style={{ gridTemplateColumns: '1.4fr 1fr', alignItems: 'start' }}>
      <div ref={ref} className="mapbox" aria-label="Property map" />
      <div style={{ display: 'grid', gap: 12, maxHeight: 560, overflow: 'auto' }}>{items.map(p => <button key={p.id} className="card" style={{ padding: 16, textAlign: 'left', display: 'flex', gap: 14 }} onClick={() => go('property', p.id)}>
        <img src={p.images[0]} alt="" style={{ width: 96, height: 72, objectFit: 'cover', borderRadius: 4 }} />
        <span><b className="serif" style={{ fontSize: 18 }}>{priceLabel(p)}</b><br />{p.title}<br /><small style={{ color: 'var(--muted)' }}>{p.area}, {p.city}</small></span></button>)}</div>
    </div></div></section>;
}
export function Compare({ go, compare, onCompare, toast }) {
  const [items, setItems] = useState([]);
  useEffect(() => { api('/properties?per=24').then(d => setItems(d.items.filter(p => compare.includes(p.id)))).catch(e => toast(e.message)); }, [compare.join(',')]);
  const rows = [['Price', p => priceLabel(p)], ['Location', p => `${p.area}, ${p.city}`], ['Type', p => p.type], ['Bedrooms', p => p.bedrooms], ['Bathrooms', p => p.bathrooms], ['Area', p => p.areaSqft.toLocaleString() + ' sq ft'], ['Price / sq ft', p => crore(Math.round(p.price / p.areaSqft))], ['Furnishing', p => p.furnishing], ['Construction', p => p.construction], ['Verified', p => p.verified ? 'Yes' : 'Pending'], ['Amenities', p => p.amenities.slice(0, 4).join(', ')]];
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="eyebrow">Comparison</div><h1 style={{ fontSize: 48, margin: '14px 0 24px' }}>Side by side.</h1>
    {items.length < 2 ? <Empty title="Pick 2–4 homes to compare" body="Use the scale icon on any property card." /> :
      <div style={{ overflowX: 'auto' }}><table className="tbl"><thead><tr><th></th>{items.map(p => <th key={p.id}><img src={p.images[0]} alt={p.title} style={{ width: 220, height: 140, objectFit: 'cover', borderRadius: 4 }} /><div className="serif" style={{ fontSize: 19, textTransform: 'none', letterSpacing: 0, color: 'var(--ink)' }}>{p.title}</div><button className="chip" onClick={() => onCompare(p.id)}>Remove</button> <button className="chip" onClick={() => go('property', p.id)}>View</button></th>)}</tr></thead>
        <tbody>{rows.map(([label, fn]) => <tr key={label}><td><b>{label}</b></td>{items.map(p => <td key={p.id}>{fn(p)}</td>)}</tr>)}</tbody></table></div>}
  </div></section>;
}
export function Concierge({ go, user, toast }) {
  const [msgs, setMsgs] = useState([{ from: 'haven', text: 'Assalam-o-Alaikum, I am the Haven Concierge. Tell me what home you are looking for — for example: “furnished three-bedroom apartment in Lahore under PKR 2 crore, near schools”. I search real Haven listings and explain every match.' }]);
  const [input, setInput] = useState(''), [results, setResults] = useState([]), [lead, setLead] = useState(null);
  const send = async text => {
    const msg = text || input; if (!msg.trim()) return;
    setMsgs(m => [...m, { from: 'me', text: msg }]); setInput('');
    try { const r = await api('/ai/concierge', { method: 'POST', body: { message: msg } }); setResults(r.results); setLead(r.requirements); setMsgs(m => [...m, { from: 'haven', text: r.reply + ' (' + r.engine + ')' }]); }
    catch (e) { toast(e.message); }
  };
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap" style={{ maxWidth: 980 }}>
    <div className="eyebrow"><Sparkles size={14} /> AI Property Concierge</div>
    <h1 style={{ fontSize: 48, margin: '14px 0 8px' }}>Describe home. We search honestly.</h1>
    <p style={{ color: 'var(--muted)' }}>Rule-based natural-language parsing over real store listings today; a configured AI provider upgrades understanding later. Availability and prices are never invented.</p>
    <div className="card" style={{ marginTop: 24 }}>
      <div className="chat">{msgs.map((m, i) => <div key={i} className={'msg' + (m.from === 'me' ? ' me' : '')}>{m.text}</div>)}</div>
      <form style={{ display: 'flex', gap: 10, padding: 16, borderTop: '1px solid var(--line)' }} onSubmit={e => { e.preventDefault(); send(); }}>
        <input className="input" value={input} onChange={e => setInput(e.target.value)} placeholder="3 bedroom house in Islamabad under PKR 9 crore…" aria-label="Describe your home" />
        <button className="btn gold"><Send size={16} /> Ask</button></form>
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
      {['Furnished 3 bedroom apartment in Lahore under PKR 3 crore', 'Luxury villa for rent in Karachi', '4 bedroom house in Islamabad under PKR 10 crore'].map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
    </div>
    {results.length > 0 && <div style={{ marginTop: 32 }}><h2 style={{ fontSize: 30, marginBottom: 16 }}>Matches, explained</h2>
      <div className="grid g3">{results.map(({ property: p, match }) => <div key={p.id}>
        <PropertyCard p={p} go={go} fav={false} compare={false} />
        <div className="card" style={{ padding: 16, marginTop: 10 }}><b>Match {match.score}%</b><div className="bar" style={{ margin: '8px 0' }}><i style={{ width: match.score + '%' }} /></div>
          {match.parts.map(part => <div key={part.label} style={{ fontSize: 13, color: 'var(--muted)' }}>{part.label}: {part.note} ({part.points}/{part.of})</div>)}</div></div>)}</div>
      <LeadCapture requirements={lead} user={user} toast={toast} /></div>}
  </div></section>;
}
function LeadCapture({ requirements, user, toast }) {
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', phone: '', timeline: 'Within 1 month', consent: false });
  return <form className="card" style={{ padding: 24, marginTop: 24, display: 'grid', gap: 12 }} onSubmit={async e => { e.preventDefault(); try { const r = await api('/ai/lead-capture', { method: 'POST', body: { ...f, requirements } }); toast(`Lead captured with your consent. Rule-based priority score ${r.score.score}/100.`); } catch (err) { toast(err.message); } }}>
    <h3 style={{ fontSize: 22 }}>Want an agent to follow up?</h3>
    <div className="grid g3"><input className="input" required placeholder="Name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
      <input className="input" type="email" required placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
      <input className="input" placeholder="Phone" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></div>
    <label style={{ fontSize: 13 }}><input type="checkbox" required checked={f.consent} onChange={e => setF({ ...f, consent: e.target.checked })} /> I consent to Haven storing these details for agent follow-up.</label>
    <button className="btn gold" style={{ justifySelf: 'start' }}>Request follow-up</button></form>;
}
export function Insights({ toast }) {
  const [trends, setTrends] = useState(null);
  const [mort, setMort] = useState({ price: 50000000, downPct: 20, ratePct: 14, years: 20 }), [mortR, setMortR] = useState(null);
  const [y, setY] = useState({ price: 50000000, monthlyRent: 250000, annualExpenses: 300000 }), [yR, setYR] = useState(null);
  const [r, setR] = useState({ price: 50000000, acquisitionCosts: 1500000, monthlyRent: 250000, annualExpenses: 300000, vacancyPct: 5, years: 5, appreciationPct: 4 }), [rR, setRR] = useState(null);
  useEffect(() => { api('/market/trends').then(setTrends).catch(() => {}); }, []);
  const calc = async (path, body, set) => { try { set(await api(path, { method: 'POST', body })); } catch (e) { toast(e.message); } };
  const Num = ({ label, value, onChange }) => <Field label={label}><input className="input" type="number" value={value} onChange={e => onChange(+e.target.value)} /></Field>;
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="eyebrow"><TrendingUp size={14} /> Investment studio</div>
    <h1 style={{ fontSize: 48, margin: '14px 0 8px' }}>Market insight, labelled.</h1>
    <p style={{ color: 'var(--muted)' }}>{trends?.basis}</p>
    <div className="grid g4" style={{ margin: '28px 0' }}>{(trends?.cities || []).map(c => <div key={c.city} className="card kpi"><span>{c.city} · {c.listings} listings</span><b>{crore(c.avgPerSqft)}</b><small>avg per sq ft (demo store)</small></div>)}</div>
    <div className="grid g3">
      <div className="card" style={{ padding: 24 }}><h3 style={{ fontSize: 24, marginBottom: 16 }}>Mortgage calculator</h3><div style={{ display: 'grid', gap: 12 }}>
        <Num label="Price (PKR)" value={mort.price} onChange={v => setMort({ ...mort, price: v })} /><Num label="Down payment %" value={mort.downPct} onChange={v => setMort({ ...mort, downPct: v })} />
        <Num label="Rate % / year" value={mort.ratePct} onChange={v => setMort({ ...mort, ratePct: v })} /><Num label="Years" value={mort.years} onChange={v => setMort({ ...mort, years: v })} />
        <button className="btn gold" onClick={() => calc('/calc/mortgage', mort, setMortR)}>Calculate</button>
        {mortR && <p><b className="serif" style={{ fontSize: 26 }}>{crore(mortR.monthly)}/month</b><br /><small style={{ color: 'var(--muted)' }}>Down {crore(mortR.downPayment)} · interest {crore(mortR.totalInterest)}. {mortR.basis}</small></p>}</div></div>
      <div className="card" style={{ padding: 24 }}><h3 style={{ fontSize: 24, marginBottom: 16 }}>Rental yield</h3><div style={{ display: 'grid', gap: 12 }}>
        <Num label="Price (PKR)" value={y.price} onChange={v => setY({ ...y, price: v })} /><Num label="Monthly rent" value={y.monthlyRent} onChange={v => setY({ ...y, monthlyRent: v })} />
        <Num label="Annual expenses" value={y.annualExpenses} onChange={v => setY({ ...y, annualExpenses: v })} />
        <button className="btn gold" onClick={() => calc('/calc/yield', y, setYR)}>Calculate</button>
        {yR && <p><b className="serif" style={{ fontSize: 26 }}>{yR.netYieldPct}% net</b><br /><small style={{ color: 'var(--muted)' }}>Gross {yR.grossYieldPct}%. {yR.basis}</small></p>}</div></div>
      <div className="card" style={{ padding: 24 }}><h3 style={{ fontSize: 24, marginBottom: 16 }}>ROI scenario</h3><div style={{ display: 'grid', gap: 12 }}>
        <Num label="Price (PKR)" value={r.price} onChange={v => setR({ ...r, price: v })} /><Num label="Monthly rent" value={r.monthlyRent} onChange={v => setR({ ...r, monthlyRent: v })} />
        <Num label="Years" value={r.years} onChange={v => setR({ ...r, years: v })} /><Num label="Appreciation % / year" value={r.appreciationPct} onChange={v => setR({ ...r, appreciationPct: v })} />
        <button className="btn gold" onClick={() => calc('/calc/roi', r, setRR)}>Calculate</button>
        {rR && <p><b className="serif" style={{ fontSize: 26 }}>{rR.roiPct}% over {r.years} yrs</b><br /><small style={{ color: 'var(--muted)' }}>{rR.annualisedPct}% annualised scenario. {rR.basis}</small></p>}</div></div>
    </div></div></section>;
}
export function BlogCards({ go }) {
  const [posts, setPosts] = useState([]);
  useEffect(() => { api('/blog').then(d => setPosts(d.items)).catch(() => {}); }, []);
  return <div className="grid g3">{posts.map(b => <article key={b.id} className="prop"><div className="ph" onClick={() => go('article', b.slug)}><img src={b.image} alt={b.title} loading="lazy" /><div className="tags"><span className="badge gold">{b.category}</span></div></div>
    <div className="bd"><h3 style={{ fontSize: 22 }}>{b.title}</h3><p style={{ color: 'var(--muted)', margin: 0 }}>{b.excerpt}</p><button className="chip" style={{ alignSelf: 'start' }} onClick={() => go('article', b.slug)}>Read article</button></div></article>)}</div>;
}
export function Article({ slug, go }) {
  const [post, setPost] = useState(null);
  useEffect(() => { api('/blog/' + slug).then(d => setPost(d.post)).catch(() => setPost({})); }, [slug]);
  if (!post) return <div className="wrap section"><Loading /></div>;
  if (!post.title) return <div className="wrap section"><Empty title="Article not found" /></div>;
  return <section className="section"><div className="wrap" style={{ maxWidth: 860 }}>
    <div className="eyebrow">{post.category} · {post.at}</div><h1 style={{ fontSize: 48, margin: '16px 0' }}>{post.title}</h1>
    <img src={post.image} alt={post.title} style={{ width: '100%', height: 420, objectFit: 'cover', borderRadius: 4 }} />
    <p style={{ fontSize: 18, marginTop: 28 }}>{post.excerpt}</p><p>{post.body}</p>
    <button className="btn ghost" onClick={() => go('blog')}>All articles</button></div></section>;
}
export function Neighborhood({ n, go }) {
  const [items, setItems] = useState([]);
  useEffect(() => { api('/properties?per=12&city=' + encodeURIComponent(n.city)).then(d => setItems(d.items)).catch(() => {}); }, [n.city]);
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="eyebrow">{n.city}</div><h1 style={{ fontSize: 52, margin: '14px 0' }}>{n.name}</h1>
    <img src={n.image} alt={n.name} style={{ width: '100%', height: 440, objectFit: 'cover', borderRadius: 4 }} />
    <p style={{ fontSize: 18, maxWidth: 760 }}>{n.summary}</p>
    <div className="grid g4">{[['Schools', n.schools], ['Hospitals', n.hospitals], ['Parks', n.parks], ['Avg / sq ft', crore(n.avgPerSqft)]].map(([k, v]) => <div key={k} className="card kpi"><span>{k}</span><b>{v}</b><small>demo neighbourhood data</small></div>)}</div>
    <h2 style={{ fontSize: 32, margin: '40px 0 20px' }}>Homes in {n.city}</h2>
    <div className="grid g3">{items.slice(0, 3).map(p => <PropertyCard key={p.id} p={p} go={go} fav={false} compare={false} />)}</div>
  </div></section>;
}
export function SimplePage({ kind, go, toast }) {
  const [cms, setCms] = useState(null), [form, setForm] = useState({ name: '', email: '', message: '' });
  useEffect(() => { api('/cms').then(setCms).catch(() => {}); }, []);
  const pages = {
    about: ['About Haven Estates', 'An intelligent real estate ecosystem connecting buyers, sellers, agents and investors through technology, transparency and exceptional property experiences. This deployment runs labelled demo data until production inventory and database are connected.'],
    privacy: ['Privacy Policy', 'We store account, inquiry and viewing data only to operate the service. Lead details are captured with consent. Private documents are authorised-access only. Demo data is fictional.'],
    terms: ['Terms & Conditions', 'Listings, valuations and calculators are informational and labelled where estimated. No payment is processed until a verified provider is connected. Verification badges reflect completed review only.'],
    cookies: ['Cookie Policy', 'Haven uses an HTTP-only session cookie for sign-in and local storage for theme and recent searches.'],
    data: ['Data Protection', 'Access is role-based and audited. Secrets live in environment variables, never in code or chat.'],
    guidelines: ['Listing Guidelines', 'Accurate photos, honest pricing, ownership documents for verification, no duplicate or misleading listings. Reports are reviewed by humans; legitimate listings are never auto-deleted.']
  };
  if (kind === 'contact') return <section className="section"><div className="wrap" style={{ maxWidth: 760 }}>
    <div className="eyebrow">Contact</div><h1 style={{ fontSize: 48, margin: '14px 0 24px' }}>Talk to Haven.</h1>
    <form className="card" style={{ padding: 28, display: 'grid', gap: 14 }} onSubmit={async e => { e.preventDefault(); try { toast((await api('/contact', { method: 'POST', body: form })).message); setForm({ name: '', email: '', message: '' }); } catch (err) { toast(err.message); } }}>
      <Field label="Name"><input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
      <Field label="Email"><input className="input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
      <Field label="Message"><textarea className="input" rows={5} required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></Field>
      <button className="btn gold">Send message</button></form></div></section>;
  if (kind === 'faq') return <section className="section"><div className="wrap" style={{ maxWidth: 860 }}>
    <div className="eyebrow">FAQ</div><h1 style={{ fontSize: 48, margin: '14px 0 28px' }}>Questions, answered.</h1>
    {(cms?.faqs || []).map(f => <details key={f.id} className="card" style={{ padding: 22, marginBottom: 12 }}><summary style={{ fontWeight: 600, cursor: 'pointer' }}>{f.q}</summary><p style={{ color: 'var(--muted)' }}>{f.a}</p></details>)}</div></section>;
  const [title, body] = pages[kind] || pages.about;
  return <section className="section"><div className="wrap" style={{ maxWidth: 860 }}>
    <div className="eyebrow">Haven Estates</div><h1 style={{ fontSize: 48, margin: '14px 0 20px' }}>{title}</h1>
    <p style={{ fontSize: 18 }}>{body}</p>
    {kind === 'about' && <img src="https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Haven Estates team meeting" style={{ width: '100%', height: 420, objectFit: 'cover', borderRadius: 4, marginTop: 24 }} />}
  </div></section>;
}
