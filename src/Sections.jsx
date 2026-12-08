import { useState } from 'react'
import { company } from './company.js'

const reasons = [
  ['Papers first', 'We match each chassis number to its documents before a car is listed. You see both.'],
  ['Faults in the open', 'Scratches, tired tyres, a slow air conditioner. If we found it, it goes in the report.'],
  ['Your mechanic is welcome', 'Bring someone you trust. Give them time with the bonnet up.'],
]
const faqs = [
  ['Do I pay to view or test drive?', 'No. Both are free. Bring a valid driver’s licence for the drive.'],
  ['Can I see the report before I come?', 'Yes. Ask when you book and we will share it before you travel.'],
  ['Can I trade in my current car?', 'Yes. Bring the car and its documents. We inspect it and explain our offer.'],
  ['Can you deliver outside Lagos?', 'Ask us. We agree the cost and timing in writing before any payment for delivery.'],
  ['How do I reserve a car?', 'View it first. We will then explain the reservation terms in writing, including when a deposit is refunded.'],
]

export function Why() {
  return <section className="why" id="why">
    <h2 data-reveal>Bought with<br />open eyes</h2>
    <p className="intro" data-reveal>A used car has a past. Harmattan Motors puts it on the table, so you can decide with the same facts we have.</p>
    <div className="reasons">{reasons.map(([t,d],i) => <article key={t} data-reveal="flip" data-delay={i*140}><div className="coin" aria-hidden="true"><b>{i === 0 ? '✓' : i === 1 ? '!' : '⚙'}</b></div><h3>{t}</h3><p>{d}</p></article>)}</div>
  </section>
}

export function Faq() {
  return <section className="faq" id="faq">
    <h2 data-reveal>Straight<br />answers</h2>
    <div>{faqs.map(([q,a]) => <details key={q} data-reveal><summary>{q}</summary><p>{a}</p></details>)}</div>
  </section>
}

function Copy({ value }) {
  const [done, set] = useState('Copy')
  return <button className="btn soft" aria-label={`Copy ${value}`} onClick={() => navigator.clipboard?.writeText(value).then(() => set('Copied'), () => set('Select it'))}>{done}</button>
}

export function Visit() {
  return <section className="visit" id="visit">
    <h2 data-reveal>Find us<br />in Lekki</h2>
    <div className="cols">
      <div className="info" data-reveal>
        {[['Call',company.phone],['WhatsApp',company.whatsapp],['Email',company.email],['Showroom',`${company.street}, ${company.city}`]].map(([k,v]) => <div className="line" key={k}><div><small>{k}</small><span>{v}</span></div><Copy value={v} /></div>)}
        <dl>{company.hours.map(([d,h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
      </div>
      <div className="mapwrap" data-reveal="flip">
        <svg className="map" viewBox="0 0 400 300" role="img" aria-label="Illustrated map marking the showroom. Not to scale.">
          <rect width="400" height="300" fill="#9fcfc2" />
          <path d="M0 40H400V220Q300 190 220 235T0 250Z" fill="#f6efe2" />
          <g stroke="#e2d3b6" strokeWidth="12" fill="none"><path d="M0 100H400M0 170H400M80 40V245M185 40V230M300 40V210" /></g>
          <path d="M0 135H400" stroke="#ff9e1b" strokeWidth="18" />
          {[[20,55],[105,55],[210,55],[325,55],[105,185],[210,185],[325,180]].map(([x,y]) => <rect key={x+'-'+y} x={x} y={y} width="48" height="30" rx="5" fill="#d9c8a6" />)}
          <g className="bob"><path d="M185 130c-26-30-26-62 0-62s26 32 0 62z" fill="#15110d" /><circle cx="185" cy="88" r="9" fill="#ff9e1b" /></g>
          <text x="200" y="280" textAnchor="middle" fontSize="13" fill="#15110d">Illustrated map, not to scale</text>
        </svg>
      </div>
    </div>
  </section>
}
