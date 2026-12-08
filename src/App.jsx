import { useEffect, useRef, useState } from 'react'
import Car3D from './Car3D.jsx'
import { Skyline, StepArt, Side } from './Art.jsx'
import { cars, naira, label } from './data.js'
import Navbar from './Navbar.jsx'
import { Why, Faq, Visit } from './Sections.jsx'
import { useReveal } from './useMotion.js'
import { company } from './company.js'

const swatches = ['#1f4e8c','#7d1f2d','#e9e6df','#8b939e','#1b1d22','#0f6b62']
const steps = [['Shortlist','Pick a car and tell us when you can come.'],['Read','Get the condition report before you travel.'],['Drive','Take it out. Bring your own mechanic too.'],['Collect','Pay when satisfied, then take papers and keys.']]
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

function tilt(e) {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--ry', `${((e.clientX-r.left)/r.width-.5)*10}deg`)
  el.style.setProperty('--rx', `${(.5-(e.clientY-r.top)/r.height)*10}deg`)
}
const flat = e => { e.currentTarget.style.setProperty('--rx','0deg'); e.currentTarget.style.setProperty('--ry','0deg') }

export default function App() {
  const [sel, setSel] = useState(0), [paint, setPaint] = useState(cars[0].paint)
  const [type, setType] = useState('all'), [budget, setBudget] = useState(45)
  const [compare, setCompare] = useState([]), [table, setTable] = useState(false)
  const car = cars[sel]
  const [flipped, setFlipped] = useState(null)
  useReveal()
  const list = cars.filter(c => (type === 'all' || c.type === type) && c.price <= budget)
  const show = (id, scroll) => { setSel(id); setPaint(cars[id].paint); if (scroll) go('top') }
  const [form, setForm] = useState({ car: '', day: '', time: 'Morning', name: '', phone: '' })
  const [step, setStep] = useState(0), [error, setError] = useState('')
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const book = value => { setForm(f => ({ ...f, car: value })); setStep(0); setError(''); go('book') }
  const dialog = useRef()
  useEffect(() => { const d = dialog.current; if (table && !d.open) d.showModal(); if (!table && d.open) d.close() }, [table])
  const today = new Date(Date.now() - new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
  const trade = form.car === 'Trade-in'

  const submit = e => {
    e.preventDefault()
    if (step === 0) { if (!form.day || form.day < today) return setError('Choose today or a later day.'); setError(''); return setStep(1) }
    if (!form.name.trim()) return setError('Enter your name.')
    if (form.phone.replace(/\D/g,'').length < 10) return setError('Enter a phone number with at least 10 digits.')
    setError(''); setStep(2)
  }
  const toggle = id => setCompare(c => c.includes(id) ? c.filter(x => x !== id) : c.length < 3 ? [...c, id] : c)

  return <>
    <Navbar go={go} onBook={() => book(car.name)} />

    <main>
      <section className="hero" id="top">
        <h1><span>See every</span> <span>side of it.</span></h1>
        <p className="lead">Inspected used cars in Lagos. Spin the car, find the faults, then come and drive it.</p>
        <div className="word" aria-hidden="true">HARMATTAN</div>
        <Car3D type={car.type} paint={paint} flaws={car.flaws} />
        <div className="console">
          <div><strong>{car.year} {car.name}</strong><span>{naira(car.price)} · {car.km},000 km · {car.box}</span></div>
          <div className="swatches" role="group" aria-label="Preview a paint colour">
            {swatches.map((c,i) => <button key={c} style={{ background: c }} aria-label={`Preview colour ${i+1}`} aria-pressed={paint === c} onClick={() => setPaint(c)} />)}
          </div>
          <div className="pick" role="group" aria-label="Choose a car">
            {cars.map(c => <button key={c.id} aria-pressed={sel === c.id} onClick={() => show(c.id)}>{c.name.split(' ').slice(1).join(' ')}</button>)}
          </div>
        </div>
        <p className="fine">Concept site. The 3D model shows body style only, and colour is a preview.</p>
      </section>

      <div className="ticker" aria-hidden="true"><div>{[0,1].map(i => <span key={i}>Papers matched ✦ Faults shown ✦ Bring your mechanic ✦ Test before you pay ✦ </span>)}</div></div>

      <section className="stock" id="stock">
        <h2 data-reveal>Pick your<br />next drive</h2>
        <div className="filters">
          <div className="seg" role="group" aria-label="Body style">
            {['all','sedan','suv','pickup'].map(t => <button key={t} aria-pressed={type === t} onClick={() => setType(t)}>{t === 'all' ? 'All' : label[t]}</button>)}
          </div>
          <label htmlFor="budget">Up to <b>{naira(budget)}</b><input id="budget" type="range" min="23" max="45" value={budget} onChange={e => setBudget(+e.target.value)} /></label>
          <span role="status">{list.length} of {cars.length} cars</span>
        </div>
        <div className="grid">
          {list.map((c, i) => <div key={c.id} className="slot" data-reveal data-delay={(i % 3) * 120}>
            <article className={`card ${flipped === c.id ? 'flipped' : ''}`} onPointerMove={tilt} onPointerLeave={flat}>
              <div className="face front" inert={flipped === c.id ? '' : undefined}>
                <div className="art">{c.photo ? <img src={c.photo} alt={`${c.year} ${c.name}`} /> : <><span aria-hidden="true">{c.year}</span><Side type={c.type} paint={c.paint} /></>}</div>
                <h3>{c.name}</h3>
                <p>{c.year} · {label[c.type]} · {c.fuel} · {c.km},000 km</p>
                <div className="price">{naira(c.price)}</div>
                <div className="row">
                  <button className="btn" onClick={() => show(c.id, true)} aria-label={`Inspect ${c.name} in 3D`}>Inspect in 3D</button>
                  <button className="btn soft" onClick={() => setFlipped(c.id)} aria-label={`Show faults on ${c.name}`}>Faults</button>
                  <button className="btn soft" aria-pressed={compare.includes(c.id)} disabled={!compare.includes(c.id) && compare.length === 3} onClick={() => toggle(c.id)} aria-label={`Compare ${c.name}`}>{compare.includes(c.id) ? 'Added ✓' : 'Compare'}</button>
                </div>
              </div>
              <div className="face back" inert={flipped === c.id ? undefined : ''}>
                <h3>What we found</h3>
                <ul>{c.flaws.map(f => <li key={f}>{f}</li>)}</ul>
                <div className="row"><button className="btn amber" onClick={() => book(c.name)}>Book a viewing</button><button className="btn soft" onClick={() => setFlipped(null)}>Turn back</button></div>
              </div>
            </article>
          </div>)}
        </div>
        {!list.length && <p>No car matches. Raise the budget or choose another body style.</p>}
        <p className="fine">Sample stock, prices and faults.</p>
      </section>

      <Why />

      <section className="how" id="how">
        <h2 data-reveal>Lagos roads.<br />Clear deals.</h2>
        <div className="steps">{steps.map(([t,d],i) => <div key={t} data-reveal="flip" data-delay={i*130}><StepArt n={i} /><h3>{i+1}. {t}</h3><p>{d}</p></div>)}</div>
        <Skyline />
      </section>

      <Faq />

      <section className="book" id="book">
        <div>
          <h2>{trade ? 'Show us yours.' : 'Come kick the tyres.'}</h2>
          <p>{trade ? 'Bring your car and its documents. We will inspect it and explain our offer.' : 'See it in daylight, take it for a drive and ask the awkward questions.'}</p>
          <p><button className="btn dark" onClick={() => book(trade ? '' : 'Trade-in')}>{trade ? 'I want to buy instead' : 'Trade in my car'}</button></p>
        </div>
        <form onSubmit={submit} noValidate data-reveal>
          <div className="progress" aria-label={`Step ${Math.min(step+1,2)} of 2`}><i className="on" /><i className={step ? 'on' : ''} /></div>
          {step === 0 && <>
            <label htmlFor="car">{trade ? 'Request' : 'Car'}<select id="car" value={form.car} onChange={set('car')}><option value="">I'm still deciding</option>{cars.map(c => <option key={c.id}>{c.name}</option>)}<option value="Trade-in">Trade in my current car</option></select></label>
            <label htmlFor="day">Day<input id="day" type="date" min={today} value={form.day} onChange={set('day')} /></label>
            <fieldset><legend>Time</legend><div className="seg">{['Morning','Afternoon','Evening'].map(t => <button type="button" key={t} aria-pressed={form.time === t} onClick={() => setForm(f => ({ ...f, time: t }))}>{t}</button>)}</div></fieldset>
          </>}
          {step === 1 && <>
            <label htmlFor="name">Your name<input id="name" placeholder="First name and surname" autoComplete="name" value={form.name} onChange={set('name')} /></label>
            <label htmlFor="phone">Phone number<input id="phone" type="tel" placeholder="11-digit mobile number" autoComplete="tel" value={form.phone} onChange={set('phone')} /></label>
          </>}
          {step === 2 && <div role="status"><h3>All filled in, {form.name.trim()}.</h3><p>{form.car || 'A viewing'} · {form.day} · {form.time}. This is a demo, so nothing was sent.</p></div>}
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row">
            {step > 0 && <button type="button" className="btn soft" onClick={() => { setStep(step-1); setError('') }}>Back</button>}
            {step < 2 && <button className="btn" type="submit">{step === 0 ? 'Continue' : trade ? 'Request valuation' : 'Request viewing'}</button>}
          </div>
        </form>
      </section>

      <Visit />
    </main>

    <footer>
      <b>HARMATTAN MOTORS</b>
      <div className="foot">
        <p>Inspected used cars, shown with their faults.<br />{company.street}, {company.city}</p>
        <p>{company.phone}<br />{company.email}</p>
        <p className="links">{[['stock','Cars'],['why','Why us'],['faq','FAQ'],['visit','Visit']].map(([id,t]) => <button key={id} onClick={() => go(id)}>{t}</button>)}</p>
      </div>
      <small>Concept site for a fictional dealer. Contact details, stock and prices are samples.</small>
      <small>Created by <a href="https://mirellix.vercel.app" target="_blank" rel="noreferrer">Mirellix</a></small>
    </footer>

    {compare.length > 0 && <div className="tray"><span>{compare.length} of 3 selected</span><button className="btn" disabled={compare.length < 2} onClick={() => setTable(true)}>{compare.length < 2 ? 'Add one more' : 'Compare now'}</button><button className="btn soft" onClick={() => setCompare([])}>Clear</button></div>}
    <dialog ref={dialog} onClose={() => setTable(false)} aria-label="Compare cars">
      <div className="scroll"><table><tbody>
        {[['Car',c=>c.name],['Year',c=>c.year],['Price',c=>naira(c.price)],['Mileage',c=>`${c.km},000 km`],['Gearbox',c=>c.box],['Fuel',c=>c.fuel],['Flaws',c=>c.flaws.join('. ')]].map(([h,f]) => <tr key={h}><th scope="row">{h}</th>{compare.map(i => <td key={i}>{f(cars[i])}</td>)}</tr>)}
      </tbody></table></div>
      <button className="btn" onClick={() => setTable(false)}>Close</button>
    </dialog>
  </>
}
