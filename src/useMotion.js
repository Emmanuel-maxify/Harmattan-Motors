import { useEffect, useState } from 'react'
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Elements stay visible at rest; the animation only plays as each one scrolls into view.
export function useReveal() {
  useEffect(() => {
    if (calm() || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return
      io.unobserve(e.target)
      if (e.target.dataset.skip) return
      const flip = e.target.dataset.reveal === 'flip'
      e.target.animate([
        { opacity: 0, transform: flip ? 'perspective(900px) rotateY(-65deg) translateY(40px)' : 'perspective(900px) rotateX(28deg) translateY(70px)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 850, delay: +(e.target.dataset.delay || 0), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })
    }), { threshold: .12 })
    document.querySelectorAll('[data-reveal]').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) el.dataset.skip = '1'
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])
}

export function useScroll(ids) {
  const [state, set] = useState({ active: ids[0], progress: 0, solid: false })
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      let active = ids[0]
      for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * .4) active = id }
      document.documentElement.style.setProperty('--y', calm() ? 0 : Math.min(scrollY, 900))
      set({ active, progress: max > 0 ? scrollY / max : 0, solid: scrollY > 30 })
    }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [])
  return state
}
