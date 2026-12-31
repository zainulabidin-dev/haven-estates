import React, { useEffect, useRef } from 'react';
import { BedDouble, Bath, Maximize, MapPin, Heart, Scale, BadgeCheck, Star } from 'lucide-react';
import { priceLabel } from '../../services/api.js';
export const Reveal = ({ children, style }) => {
  const ref = useRef();
  useEffect(() => { const el = ref.current; const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && el.classList.add('in')), { threshold: .12 }); if (el) io.observe(el); return () => io.disconnect(); }, []);
  return <div ref={ref} className="reveal" style={style}>{children}</div>;
};
export const Empty = ({ title = 'Nothing here yet', body }) => <div className="empty"><h3 style={{ fontSize: 24, marginBottom: 8 }}>{title}</h3>{body && <p>{body}</p>}</div>;
export const Loading = () => <div className="grid g3">{[1, 2, 3].map(i => <div key={i} className="skel" />)}</div>;
export function PropertyCard({ p, go, fav, onFav, compare, onCompare }) {
  return <article className="prop">
    <div className="ph" onClick={() => go('property', p.id)}>
      <img src={p.images?.[0]} alt={p.title} loading="lazy" />
      <div className="tags"><span className="badge gold">{p.purpose === 'rent' ? 'For rent' : 'For sale'}</span>{p.luxury && <span className="badge dark">Luxury</span>}{p.verified && <span className="badge green"><BadgeCheck size={12} /> Verified</span>}</div>
      <div className="acts">
        <button className={fav ? 'on' : ''} aria-label="Favourite" onClick={e => { e.stopPropagation(); onFav?.(p.id); }}><Heart size={17} fill={fav ? 'currentColor' : 'none'} /></button>
        <button className={compare ? 'on' : ''} aria-label="Compare" onClick={e => { e.stopPropagation(); onCompare?.(p.id); }}><Scale size={17} /></button>
      </div>
    </div>
    <div className="bd">
      <div className="price">{priceLabel(p)}</div>
      <h3 style={{ fontSize: 21, cursor: 'pointer' }} onClick={() => go('property', p.id)}>{p.title}</h3>
      <div className="loc"><MapPin size={14} /> {p.area}, {p.city} · {p.type}</div>
      <div className="facts">
        {p.bedrooms > 0 && <span><BedDouble size={15} /> {p.bedrooms} beds</span>}
        {p.bathrooms > 0 && <span><Bath size={15} /> {p.bathrooms} baths</span>}
        <span><Maximize size={15} /> {p.areaSqft?.toLocaleString()} sq ft</span>
        {p.agent && <span><Star size={14} /> {p.agent.name}</span>}
      </div>
    </div>
  </article>;
}
export const Field = ({ label, children }) => <div><label className="fl">{label}</label>{children}</div>;
export const Modal = ({ title, onClose, children }) => <div className="modal-bg" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()}>
  <button className="icon-btn" style={{ position: 'absolute', top: 16, right: 16 }} onClick={onClose} aria-label="Close">✕</button>
  <h2 style={{ fontSize: 30, marginBottom: 20 }}>{title}</h2>{children}</div></div>;
