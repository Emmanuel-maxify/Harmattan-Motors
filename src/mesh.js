// Procedural car geometry: lofted body and cabin plus lathed wheels. No model files.
const PAINT = 0, GLASS = 1, RUBBER = 2, METAL = 3, LAMP = 4, TAIL = 5, DARK = 6
const lerp = (a, b, t) => a + (b - a) * t
const curve = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
    return lerp(y0, y1, (x - x0) / (x1 - x0))
  }
  return pts[pts.length - 1][1]
}
const shapes = {
  sedan: { belt: [[-2.3,.8],[-2.15,1],[-1.4,1.08],[0,1.06],[1,1.02],[1.9,.88],[2.3,.64]], roof: [[-1.6,1.07],[-1,1.5],[-.55,1.65],[0,1.69],[.45,1.62],[.8,1.4],[1.2,1.05]] },
  suv: { belt: [[-2.3,1.05],[-2.15,1.18],[0,1.17],[1.2,1.12],[2,.98],[2.3,.72]], roof: [[-2.2,1.18],[-2.02,1.78],[-1.6,1.96],[0,2],[.45,1.9],[1.25,1.14]] },
  pickup: { belt: [[-2.35,1.08],[-2.25,1.14],[0,1.14],[1.3,1.1],[2.05,.98],[2.3,.72]], roof: [[-.65,1.13],[-.55,1.84],[-.3,1.95],[.4,1.93],[.65,1.82],[1.3,1.11]] },
}
export function buildCar(type) {
  const pos = [], nor = [], mat = []
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]]
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
  const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
  // grid[i][j] with j wrapping round; smooth normals, one material per face
  function surface(grid, pick) {
    const n = grid.length, m = grid[0].length
    const normals = grid.map((row, i) => row.map((p, j) => {
      const a = grid[Math.min(n-1,i+1)][j], b = grid[Math.max(0,i-1)][j]
      return unit(cross(sub(row[(j+1)%m], row[(j+m-1)%m]), sub(a, b)))
    }))
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) {
      const q = [[i,j],[i+1,j],[i+1,(j+1)%m],[i,(j+1)%m]], id = pick(q.map(([a,b]) => grid[a][b]))
      for (const k of [0,1,2,0,2,3]) { const [a,b] = q[k]; pos.push(...grid[a][b]); nor.push(...normals[a][b]); mat.push(id) }
    }
  }
  const ring = (x, y0, y1, w, power, taper, m = 48) => Array.from({ length: m }, (_, j) => {
    const t = j / m * Math.PI * 2, c = Math.cos(t), s = Math.sin(t)
    const y = (y0+y1)/2 + (y1-y0)/2 * Math.sign(s) * Math.abs(s) ** (2/power)
    const z = w * Math.sign(c) * Math.abs(c) ** (2/power) * (1 - taper * Math.max(0, (y-y0)/(y1-y0 || 1)))
    return [x, y, z]
  })
  const { belt, roof } = shapes[type]
  const x0 = belt[0][0], x1 = belt[belt.length-1][0], body = []
  body.push(ring(x0, .62, .64, .02, 5, 0))
  for (let i = 0; i <= 110; i++) {
    const x = lerp(x0, x1, i/110), end = Math.min(x-x0, x1-x), e = Math.min(1, end/.35)
    let low = lerp(.5, .3, e)
    for (const wx of [-1.45, 1.45]) { const d = Math.abs(x-wx); if (d < .53) low = Math.max(low, .42 + Math.sqrt(.53*.53 - d*d)) }
    const top = curve(belt, x)
    body.push(ring(x, Math.min(low, top-.06), top, .96 * (.8 + .2 * Math.sqrt(e)), 5, .06))
  }
  body.push(ring(x1, .5, .52, .02, 5, 0))
  surface(body, () => PAINT)
  const r0 = roof[0][0], r1 = roof[roof.length-1][0], cab = []
  for (let i = 0; i <= 80; i++) {
    const x = lerp(r0, r1, i/80)
    cab.push(ring(x, curve(belt, x) - .1, Math.max(curve(roof, x), curve(belt, x) - .05), .9, 6, .27))
  }
  surface(cab, p => {
    const x = (p[0][0]+p[2][0])/2, y = (p[0][1]+p[2][1])/2, z = Math.abs((p[0][2]+p[2][2])/2)
    const top = curve(roof, x), base = curve(belt, x), slope = Math.abs(curve(roof, x+.08) - curve(roof, x-.08)) / .16
    if (y < base + .05) return PAINT
    if (y > top - .09) return slope > .35 && z < .6 ? GLASS : PAINT
    if (Math.abs(x + .08) < .055 || (type === 'suv' && Math.abs(x + 1.15) < .06)) return DARK
    return top - base > .2 ? GLASS : PAINT
  })
  // lathe around the axle (z)
  const lathe = (cx, cz, side, profile, id) => surface(profile.map(([r, d]) =>
    Array.from({ length: 40 }, (_, j) => { const a = j/40*Math.PI*2*side; return [cx + Math.cos(a)*r, .42 + Math.sin(a)*r, cz + d*side] })), () => id)
  const box = (c, s, angle, id) => {
    const co = Math.cos(angle), si = Math.sin(angle)
    const v = (a,b,d) => { const x = a*s[0]/2, y = b*s[1]/2; return [c[0]+x*co-y*si, c[1]+x*si+y*co, c[2]+d*s[2]/2] }
    const faces = [[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]
    for (const f of faces) { const p = f.map(q => v(...q)), n = unit(cross(sub(p[1],p[0]), sub(p[2],p[0]))); for (const k of [0,1,2,0,2,3]) { pos.push(...p[k]); nor.push(...n); mat.push(id) } }
  }
  for (const wx of [-1.45, 1.45]) for (const side of [-1, 1]) {
    const z = side * .84
    lathe(wx, z, side, [[.27,-.16],[.38,-.17],[.42,-.12],[.42,.12],[.38,.17],[.3,.16]], RUBBER)
    lathe(wx, z, side, [[.3,.16],[.29,.18],[.26,.15],[.25,.09],[.001,.09]], DARK)
    lathe(wx, z, side, [[.295,.165],[.285,.19],[.255,.165]], METAL)
    for (let k = 0; k < 5; k++) { const a = k/5*Math.PI*2 + .3; box([wx+Math.cos(a)*.13, .42+Math.sin(a)*.13, z+side*.14], [.27,.065,.05], a, METAL) }
    lathe(wx, z, side, [[.07,.1],[.065,.18],[.001,.19]], METAL)
  }
  for (const side of [-1, 1]) {
    box([x1-.07, .7, side*.52], [.1,.09,.42], -.15, LAMP)
    box([x0+.05, type === 'sedan' ? .84 : .98, side*.6], [.1,.13,.34], 0, TAIL)
    box([.98, curve(belt,.98)+.1, side*.98], [.2,.13,.22], 0, PAINT)
    box([-.3, .9, side*.945], [.2,.035,.04], 0, METAL)
    box([.55, .9, side*.945], [.2,.035,.04], 0, METAL)
    box([0, .34, side*.88], [1.8,.1,.1], 0, DARK)
  }
  box([x1-.03, .5, 0], [.08,.16,.9], 0, DARK)
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), mat: new Float32Array(mat), count: mat.length }
}
export const hotspots = {
  sedan: [[-2.15,.8,.7],[1.45,.7,1.05]], suv: [[.85,1.6,.65],[0,1.1,.98]], pickup: [[-2.3,.95,.35],[-1.5,1.18,.6]],
}
