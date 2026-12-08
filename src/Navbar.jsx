import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useScroll } from './useMotion.js'

const links = [['top','Showroom'],['stock','Cars'],['why','Why us'],['how','How it works'],['faq','FAQ'],['visit','Visit']]

export default function Navbar({ go, onBook }) {
  const { active, progress, solid } = useScroll([...links.map(l => l[0]), 'book'].sort((a,b) => order.indexOf(a) - order.indexOf(b)))
  const [open, setOpen] = useState(false), [pill, setPill] = useState({ left: 0, width: 0 }), [width, setWidth] = useState(0)
  const refs = useRef({})
  useEffect(() => { const on = () => setWidth(innerWidth); on(); addEventListener('resize', on); document.fonts?.ready.then(() => setWidth(w => w + .1)); return () => removeEventListener('resize', on) }, [])
  useLayoutEffect(() => { const el = refs.current[active]; setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : { left: 0, width: 0 }) }, [active, width])
  const jump = id => { setOpen(false); go(id) }
  return (
    <header className={solid || open ? 'solid' : ''} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <div className="bar">
        <button className="logo" onClick={() => jump('top')}><i aria-hidden="true" />Harmattan</button>
        <nav aria-label="Main">
          <span className="glide" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} aria-hidden="true" />
          {links.map(([id,t]) => <button key={id} ref={el => (refs.current[id] = el)} aria-current={active === id ? 'true' : undefined} onClick={() => jump(id)}>{t}</button>)}
        </nav>
        <button className="btn amber" onClick={() => { setOpen(false); onBook() }}>Book a viewing</button>
        <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
        <i className="meter" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      </div>
      {open && <div className="sheet">{links.map(([id,t], i) => <button key={id} style={{ animationDelay: `${i*45}ms` }} onClick={() => jump(id)}>{t}</button>)}</div>}
    </header>
  )
}
const order = ['top','stock','why','how','faq','book','visit']
