// Haven Estates business logic: calculators, AI concierge parsing (rule-based
// NLP over real store listings, labelled), match scoring, valuation estimate,
// duplicate detection, lead scoring. No fabricated outputs: every result is
// computed from records passed in and labelled with its basis.
export const money = n => 'PKR ' + Math.round(n).toLocaleString('en-US');
export const crore = n => n >= 1e7 ? `PKR ${(n / 1e7).toFixed(2).replace(/\.00$/, '')} crore` : n >= 1e5 ? `PKR ${(n / 1e5).toFixed(1)} lakh` : money(n);

export function mortgage({ price, downPct = 20, ratePct = 14, years = 20 }) {
  const principal = price * (1 - downPct / 100);
  const r = ratePct / 100 / 12, n = years * 12;
  const monthly = r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
  return { principal: Math.round(principal), downPayment: Math.round(price - principal), monthly: Math.round(monthly), totalInterest: Math.round(monthly * n - principal), totalPaid: Math.round(monthly * n), basis: 'Standard amortisation formula on your inputs. Bank rates/eligibility vary; not a loan offer.' };
}
export function rentalYield({ price, monthlyRent, annualExpenses = 0 }) {
  const gross = monthlyRent * 12 / price * 100;
  const net = (monthlyRent * 12 - annualExpenses) / price * 100;
  return { grossYieldPct: +gross.toFixed(2), netYieldPct: +net.toFixed(2), annualRent: monthlyRent * 12, basis: 'Computed from the price, rent and expenses you entered. Not a guaranteed return.' };
}
export function roi({ price, acquisitionCosts = 0, monthlyRent, annualExpenses = 0, vacancyPct = 5, years = 5, appreciationPct = 4 }) {
  const invested = price + acquisitionCosts;
  const netRentYear = monthlyRent * 12 * (1 - vacancyPct / 100) - annualExpenses;
  const futureValue = price * Math.pow(1 + appreciationPct / 100, years);
  const totalReturn = netRentYear * years + (futureValue - price);
  return { invested, netRentYear: Math.round(netRentYear), futureValue: Math.round(futureValue), totalReturn: Math.round(totalReturn), roiPct: +(totalReturn / invested * 100).toFixed(2), annualisedPct: +((Math.pow(1 + totalReturn / invested, 1 / years) - 1) * 100).toFixed(2), basis: 'Scenario estimate from your assumptions (vacancy, appreciation). Property returns are not guaranteed.' };
}

// --- AI concierge: deterministic natural-language requirement extraction ---
const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Faisalabad', 'Rawalpindi', 'Multan', 'Peshawar', 'Quetta'];
const TYPES = { apartment: 'Apartment', flat: 'Apartment', house: 'House', villa: 'Villa', penthouse: 'Penthouse', plot: 'Plot', land: 'Plot', commercial: 'Commercial', office: 'Commercial', shop: 'Commercial', townhouse: 'House' };
export function parseConcierge(text = '') {
  const t = ' ' + text.toLowerCase() + ' ';
  const out = { raw: text };
  for (const c of CITIES) if (t.includes(c.toLowerCase())) out.city = c;
  for (const [k, v] of Object.entries(TYPES)) if (t.includes(k)) { out.type = v; break; }
  const bed = t.match(/(\d+)[\s-]*(?:bed|bedroom|br\b)/) || t.match(/(one|two|three|four|five|six)[\s-]*(?:bed|bedroom)/);
  if (bed) out.bedrooms = isNaN(+bed[1]) ? { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }[bed[1]] : +bed[1];
  const bath = t.match(/(\d+)\s*(?:bath|bathroom)/); if (bath) out.bathrooms = +bath[1];
  // budget: "under PKR 2 crore", "below 1.5 crore", "under 80 lakh", "max 25000000"
  const croreM = t.match(/(?:under|below|max|up to|within|budget(?: of)?)\s*(?:pkr|rs\.?)?\s*([\d.]+)\s*crore/);
  const lakhM = t.match(/(?:under|below|max|up to|within|budget(?: of)?)\s*(?:pkr|rs\.?)?\s*([\d.]+)\s*lakh/);
  const plainM = t.match(/(?:under|below|max|up to|within)\s*(?:pkr|rs\.?)?\s*([\d,]{6,})/);
  if (croreM) out.maxPrice = Math.round(parseFloat(croreM[1]) * 1e7);
  else if (lakhM) out.maxPrice = Math.round(parseFloat(lakhM[1]) * 1e5);
  else if (plainM) out.maxPrice = parseInt(plainM[1].replace(/,/g, ''), 10);
  if (/\brent\b|rental|monthly/.test(t)) out.purpose = 'rent';
  else if (/\bbuy\b|purchase|for sale/.test(t)) out.purpose = 'buy';
  if (/furnished/.test(t) && !/unfurnished/.test(t)) out.furnishing = 'Furnished';
  if (/luxury|premium|exclusive/.test(t)) out.luxury = true;
  const near = t.match(/near\s+([a-z ]{3,30})/); if (near) out.near = near[1].trim().replace(/\b(please|thanks)\b/g, '').trim();
  return out;
}
export function matchScore(req, p) {
  const parts = [];
  let score = 0, max = 0;
  const add = (label, pts, cap, note) => { score += pts; max += cap; parts.push({ label, points: pts, of: cap, note }); };
  if (req.maxPrice) add('Budget', p.price <= req.maxPrice ? 30 : Math.max(0, 30 - Math.round((p.price - req.maxPrice) / req.maxPrice * 60)), 30, p.price <= req.maxPrice ? `${crore(p.price)} within ${crore(req.maxPrice)}` : `${crore(p.price)} above ${crore(req.maxPrice)}`);
  if (req.city) add('Location', p.city === req.city ? 25 : 0, 25, p.city === req.city ? `In ${req.city}` : `In ${p.city}, not ${req.city}`);
  if (req.bedrooms) add('Space', p.bedrooms >= req.bedrooms ? 20 : Math.max(0, 20 - (req.bedrooms - p.bedrooms) * 8), 20, `${p.bedrooms} bedrooms vs ${req.bedrooms} wanted`);
  if (req.type) add('Property type', p.type === req.type ? 15 : 0, 15, p.type === req.type ? `Is a ${req.type}` : `Is a ${p.type}`);
  if (req.furnishing) add('Furnishing', p.furnishing === req.furnishing ? 10 : 0, 10, p.furnishing);
  if (!max) return { score: 50, parts: [{ label: 'General', points: 50, of: 100, note: 'No specific requirements given' }] };
  return { score: Math.round(score / max * 100), parts };
}
export function valuation(property, all) {
  const comps = all.filter(p => p.id !== property.id && p.city === property.city && p.type === property.type && p.purpose === property.purpose && p.areaSqft > 0);
  if (!comps.length) return { estimate: null, confidence: 'low', comparables: [], basis: 'No comparable listings in the store for this city/type; no estimate produced.' };
  const rates = comps.map(p => p.price / p.areaSqft).sort((a, b) => a - b);
  const median = rates[Math.floor(rates.length / 2)];
  const estimate = Math.round(median * property.areaSqft);
  return { estimate, low: Math.round(estimate * 0.92), high: Math.round(estimate * 1.08), confidence: comps.length >= 4 ? 'medium' : 'low', comparables: comps.slice(0, 5).map(p => ({ id: p.id, title: p.title, price: p.price, areaSqft: p.areaSqft, perSqft: Math.round(p.price / p.areaSqft) })), basis: `Median price/sq ft of ${comps.length} comparable ${property.type} listings in ${property.city} in this store (demo data). Estimate only — not a certified valuation.` };
}
export function duplicateCandidates(property, all) {
  return all.filter(p => p.id !== property.id).map(p => {
    let s = 0; const reasons = [];
    if (p.city === property.city && p.area && p.area === property.area) { s += 30; reasons.push('Same area'); }
    if (p.price === property.price) { s += 25; reasons.push('Same price'); }
    if (p.bedrooms === property.bedrooms && p.areaSqft === property.areaSqft) { s += 25; reasons.push('Same beds + size'); }
    if (p.images?.[0] && p.images[0] === property.images?.[0]) { s += 40; reasons.push('Same cover image'); }
    const words = a => new Set((a || '').toLowerCase().split(/\W+/).filter(w => w.length > 3));
    const a = words(property.title), b = words(p.title);
    const overlap = [...a].filter(w => b.has(w)).length;
    if (a.size && overlap / a.size > 0.6) { s += 20; reasons.push('Similar title'); }
    return { id: p.id, title: p.title, score: s, reasons };
  }).filter(x => x.score >= 50).sort((a, b) => b.score - a.score);
}
export function leadScore(lead) {
  let s = 0; const reasons = [];
  if (lead.budget) { s += 25; reasons.push('Budget stated'); }
  if (lead.city) { s += 15; reasons.push('City stated'); }
  if (lead.timeline && /now|immediate|month|week/i.test(lead.timeline)) { s += 25; reasons.push('Near-term timeline'); }
  else if (lead.timeline) { s += 10; reasons.push('Timeline stated'); }
  if (lead.phone) { s += 20; reasons.push('Phone provided'); }
  if (lead.propertyId) { s += 15; reasons.push('Specific property interest'); }
  return { score: Math.min(100, s), reasons, basis: 'Rule-based score from fields the lead provided. Not an AI prediction.' };
}
export function describeProperty(p) {
  // Template generation from verified fields only — never invents features.
  const bits = [`${p.bedrooms ? p.bedrooms + '-bedroom ' : ''}${p.type.toLowerCase()} in ${p.area}, ${p.city}`, p.areaSqft ? `${p.areaSqft.toLocaleString()} sq ft` : null, p.furnishing ? p.furnishing.toLowerCase() : null, p.amenities?.length ? `with ${p.amenities.slice(0, 4).join(', ').toLowerCase()}` : null].filter(Boolean);
  return { title: `${p.title} — ${p.type} for ${p.purpose === 'rent' ? 'rent' : 'sale'} in ${p.area}, ${p.city}`, description: `A ${bits.join(', ')}. Listed at ${crore(p.price)}${p.purpose === 'rent' ? ' per month' : ''}. ${p.verified ? 'This listing has completed Haven verification.' : 'Verification status is shown on the listing.'} Arrange a viewing through Haven Estates.`, caption: `${p.title} · ${p.area}, ${p.city} · ${crore(p.price)}${p.purpose === 'rent' ? '/month' : ''} — via Haven Estates`, basis: 'Generated from this listing\u2019s own recorded fields only; no features invented.' };
}
