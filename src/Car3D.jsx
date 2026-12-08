import { useEffect, useRef, useState } from 'react'
import { buildCar, hotspots } from './mesh.js'

const VS = `attribute vec3 p,n;attribute float m;uniform mat4 mvp;uniform float yaw;varying vec3 N,W;varying float M;
void main(){float c=cos(yaw),s=sin(yaw);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);N=R*n;W=R*p;M=m;gl_Position=mvp*vec4(p,1.);}`
const FS = `precision mediump float;varying vec3 N,W;varying float M;uniform vec3 paint,eye;
void main(){vec3 n=normalize(N),v=normalize(eye-W);if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);
vec3 env=mix(vec3(.23,.12,.04),vec3(1.,.72,.36),smoothstep(-.25,.5,r.y));
env+=vec3(1.)*smoothstep(.5,.62,r.y)*(1.-smoothstep(.72,.86,r.y))*.8;
env+=vec3(1.)*smoothstep(.1,.13,r.y)*(1.-smoothstep(.15,.2,r.y))*.35;
float d=max(dot(n,normalize(vec3(.4,.9,.5))),0.),f=pow(1.-max(dot(n,v),0.),3.);int id=int(M+.5);vec3 c;
if(id==0)c=paint*(.32+.75*d)+env*(.12+.6*f);
else if(id==1)c=vec3(.035,.055,.07)+env*(.28+.6*f);
else if(id==2)c=vec3(.045)*(.7+d);
else if(id==3)c=env*.75+vec3(.2)*d;
else if(id==4)c=vec3(1.,.96,.82);
else if(id==5)c=vec3(.85,.08,.04)*(.7+.4*d);
else c=vec3(.05,.05,.055)+env*.08;
gl_FragColor=vec4(c,1.);}`

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c*4+r] += a[k*4+r]*b[c*4+k]; return o }

export default function Car3D({ type, paint, flaws }) {
  const canvas = useRef(), pins = useRef([]), view = useRef({ yaw: -.6, v: 0, drag: null, auto: true, goal: null })
  const props = useRef({}); props.current = { type, paint }
  const [failed, setFailed] = useState(false), [open, setOpen] = useState(null)
  useEffect(() => setOpen(null), [flaws])

  useEffect(() => {
    const el = canvas.current, gl = el.getContext('webgl', { antialias: true })
    if (!gl) { setFailed(true); return }
    const prog = gl.createProgram()
    for (const [kind, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s) }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setFailed(true); return }
    gl.useProgram(prog); gl.enable(gl.DEPTH_TEST)
    const attrs = [['p',3],['n',3],['m',1]].map(([name, size]) => ({ loc: gl.getAttribLocation(prog, name), size, buf: gl.createBuffer() }))
    const U = n => gl.getUniformLocation(prog, n), uMvp = U('mvp'), uYaw = U('yaw'), uPaint = U('paint'), uEye = U('eye')
    const born = performance.now()
    let built = null, count = 0, raf, color = null
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const frame = () => {
      const { type, paint } = props.current, s = view.current
      if (built !== type) {
        const g = buildCar(type); [g.pos, g.nor, g.mat].forEach((data, i) => { const a = attrs[i]; gl.bindBuffer(gl.ARRAY_BUFFER, a.buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(a.loc); gl.vertexAttribPointer(a.loc, a.size, gl.FLOAT, false, 0, 0) })
        count = g.count; built = type
      }
      if (s.goal !== null) { const d = Math.atan2(Math.sin(s.goal-s.yaw), Math.cos(s.goal-s.yaw)); s.yaw += d*.09; if (Math.abs(d) < .01) s.goal = null }
      else if (!s.drag) { s.yaw += s.v; s.v *= .94; if (s.auto && !s.hover && !still && performance.now() - born < 6000) s.yaw += .0035 }
      const dpr = Math.min(devicePixelRatio, 2), w = el.clientWidth, h = el.clientHeight
      if (el.width !== Math.round(w*dpr) || el.height !== Math.round(h*dpr)) { el.width = Math.round(w*dpr); el.height = Math.round(h*dpr) }
      gl.viewport(0, 0, el.width, el.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const aspect = w/h, f = 1/Math.tan(.25), dist = Math.max(8.4, 12.6/aspect), pitch = .2, ty = .95
      const proj = new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,-1.01,-1, 0,0,-.2,0])
      const cp = Math.cos(pitch), sp = Math.sin(pitch)
      const cam = mul(new Float32Array([1,0,0,0, 0,cp,sp,0, 0,-sp,cp,0, 0,0,-dist,1]), new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,-ty,0,1]))
      const turn = s.yaw + (still ? 0 : Math.min(scrollY, 700) * .0022)
      const c = Math.cos(turn), n = Math.sin(turn)
      const mvp = mul(mul(proj, cam), new Float32Array([c,0,-n,0, 0,1,0,0, n,0,c,0, 0,0,0,1]))
      const target = [1,3,5].map(i => parseInt(paint.slice(i,i+2),16)/255)
      color = color ? color.map((v,i) => v + (target[i]-v)*.12) : target
      const eye = [0, ty + sp*dist, cp*dist]
      gl.uniformMatrix4fv(uMvp, false, mvp); gl.uniform1f(uYaw, turn); gl.uniform3fv(uPaint, color); gl.uniform3fv(uEye, eye)
      gl.drawArrays(gl.TRIANGLES, 0, count)
      hotspots[type].forEach((p, i) => {
        const pin = pins.current[i]; if (!pin) return
        const q = [0,1,2,3].map(r => mvp[r]*p[0] + mvp[4+r]*p[1] + mvp[8+r]*p[2] + mvp[12+r])
        const facing = -p[0]*n + p[2]*c  // z toward camera after rotation
        pin.style.transform = `translate(${(q[0]/q[3]+1)/2*w}px, ${(1-q[1]/q[3])/2*h}px)`
        pin.style.opacity = facing > -.15 ? 1 : .28
      })
      raf = requestAnimationFrame(frame)
    }
    frame()
    return () => cancelAnimationFrame(raf)
  }, [])

  const s = view.current
  const down = e => { s.drag = e.clientX; s.auto = false; s.goal = null; s.v = 0; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = e => { if (s.drag === null) return; s.v = (e.clientX - s.drag)*.008; s.yaw += s.v; s.drag = e.clientX }
  const up = () => { s.drag = null }
  const inspect = i => { const p = hotspots[type][i]; s.auto = false; s.goal = Math.atan2(-p[0], p[2]) - Math.min(scrollY, 700) * .0022; setOpen(i) }

  if (failed) return <div className="stage nogl"><p>3D view needs WebGL, which this browser has turned off.</p><ul>{flaws.map(f => <li key={f}>{f}</li>)}</ul></div>
  return (
    <div className="stage" onPointerEnter={() => (s.hover = true)} onPointerLeave={() => (s.hover = false)} onPointerDown={() => (s.auto = false)}>
      <div className="floor" aria-hidden="true" />
      <canvas ref={canvas} role="img" aria-label="3D model showing the body style. Drag or use arrow keys to rotate." tabIndex={0}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={e => { const d = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (d) { e.preventDefault(); s.auto = false; s.goal = s.yaw + d } }} />
      {flaws.map((text, i) => (
        <div className="pin" key={i} ref={el => (pins.current[i] = el)}>
          <button onClick={() => inspect(i)} aria-label={`Flaw ${i+1}: ${text}`}>{i+1}</button>
        </div>
      ))}
      <p className="caption" aria-live="polite">{open === null ? 'Drag to spin. Tap a number to see a flaw.' : flaws[open]}</p>
    </div>
  )
}
