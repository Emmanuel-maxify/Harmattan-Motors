// Original flat illustrations
export function Skyline() {
  const towers = [[20,70,38],[62,120,30],[96,92,44],[145,150,34],[183,105,52],[1010,96,46],[1060,160,32],[1096,118,50],[1150,76,34]]
  return <svg className="skyline" viewBox="0 0 1200 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="600" cy="170" r="105" fill="#ff9e1b" />
    {towers.map(([x,h,w]) => <g key={x}><rect x={x} y={190-h} width={w} height={h} fill="#15110d" />{Array.from({length:Math.floor(h/22)},(_,i)=><rect key={i} x={x+7} y={199-h+i*20} width={w-14} height="5" fill="#ff9e1b" opacity=".6" />)}</g>)}
    <path d="M0 160H1200V176H0Z" fill="#15110d" />
    {Array.from({length:21},(_,i)=><rect key={i} x={i*60+12} y="176" width="12" height="36" fill="#15110d" />)}
    {[0,1,2].map(i=><path key={i} d={`M${130+i*330} ${210+i*6}q20-9 40 0t40 0t40 0t40 0`} fill="none" stroke="#f6efe2" strokeWidth="3" opacity=".5" />)}
    <g className="drive"><path d="M0 154V140l16-3 16-17h38l20 17 18 4v13Z" fill="#f6efe2" /><circle cx="24" cy="155" r="9" fill="#15110d" stroke="#f6efe2" strokeWidth="3" /><circle cx="84" cy="155" r="9" fill="#15110d" stroke="#f6efe2" strokeWidth="3" /></g>
  </svg>
}
export function StepArt({ n }) {
  return <svg viewBox="0 0 160 120" aria-hidden="true">
    <circle cx="96" cy="52" r="46" fill="#ff9e1b" />
    {n === 0 && <g><rect x="28" y="30" width="70" height="80" rx="8" fill="#15110d" /><path d="M40 52h46M40 68h46M40 84h28" stroke="#f6efe2" strokeWidth="6" strokeLinecap="round" /><path d="M92 74l34 14-15 5-7 15z" fill="#f6efe2" stroke="#15110d" strokeWidth="4" /></g>}
    {n === 1 && <g><path d="M34 14h58l22 22v72H34Z" fill="#f6efe2" stroke="#15110d" strokeWidth="5" /><path d="M48 46h46M48 62h46" stroke="#15110d" strokeWidth="5" /><circle cx="94" cy="82" r="22" fill="#0f6b62" /><path d="M83 82l8 8 15-17" fill="none" stroke="#f6efe2" strokeWidth="6" /></g>}
    {n === 2 && <g fill="none" stroke="#15110d" strokeWidth="11"><circle cx="76" cy="62" r="45" /><path d="M32 58h88M76 62v44" /><circle cx="76" cy="62" r="11" fill="#f6efe2" strokeWidth="6" /></g>}
    {n === 3 && <g><circle cx="52" cy="62" r="28" fill="none" stroke="#15110d" strokeWidth="14" /><path d="M78 62h60M118 64v22M135 64v16" stroke="#15110d" strokeWidth="13" /></g>}
  </svg>
}
export function Side({ type, paint }) {
  const d = { sedan: 'M10 74V54l30-7 40-27h60l38 28 34 8 4 18Z', suv: 'M10 74V34l16-18h110l34 30 42 10 4 18Z', pickup: 'M8 74V46h78l8-30h54l28 30 38 9 3 19Z' }[type]
  const w = { sedan: 'M62 45l24-18h21v18ZM115 27h22l25 18h-47Z', suv: 'M28 40l6-16h38v16ZM80 24h30v16H80ZM118 24h16l20 16h-36Z', pickup: 'M100 24h20v20h-26ZM128 24h18l18 20h-36Z' }[type]
  return <svg viewBox="0 0 224 100" aria-hidden="true"><ellipse cx="112" cy="90" rx="106" ry="5" fill="#000" opacity=".25" /><path d={d} fill={paint} /><path d={w} fill="#15110d" opacity=".85" />{[52,170].map(x=><g key={x}><circle cx={x} cy="74" r="18" fill="#15110d" /><circle cx={x} cy="74" r="8" fill="#d8d3c8" /></g>)}</svg>
}
