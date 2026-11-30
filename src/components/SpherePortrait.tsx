import { useEffect, useRef, useState } from 'react'
import modelUrl from '../assets/portrait.bin?url'

// Each eight-byte record stores two half-pixel coordinates, depth, and sampled RGB.
function unpackBust(buffer: ArrayBuffer) {
  const records = new DataView(buffer)
  const vertices: number[] = []
  for (let offset = 0; offset < buffer.byteLength; offset += 8) {
    vertices.push(records.getUint16(offset, true) / 2 - 202,
      174 - records.getUint16(offset + 2, true) / 2, records.getUint8(offset + 4) - 40,
      ...[5, 6, 7].map(i => records.getUint8(offset + i) / 255), 0)
  }
  for (const x of [-32, 32]) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy > 10) continue
      const shade = dx === -1 && dy === 1 ? .94 : Math.hypot(dx, dy) < 2 ? .035 : .19
      vertices.push(x + dx, 37 + dy, 22, shade, shade, shade, 1)
    }
  }
  return new Float32Array(vertices)
}

const vertexSource = `
attribute vec3 position, color;
attribute float iris;
uniform vec2 viewport, gaze;
uniform vec2 pointer;
uniform float scatter;
uniform float scale;
varying vec3 tint;
void main() {
  vec3 p = position;
  p.xy += iris * gaze * vec2(4.4, 1.15);
  float yaw = gaze.x * .13, pitch = gaze.y * .065;
  vec2 xy = vec2(p.x*cos(yaw) + p.z*sin(yaw), p.y*cos(pitch) + p.z*sin(pitch));
  vec2 delta = xy - pointer;
  float seed = fract(sin(dot(position.xy, vec2(12.9898,78.233))) * 43758.5453);
  vec2 jitter = vec2(cos(seed * 6.283), sin(seed * 6.283));
  float influence = 1. - smoothstep(0., 54., length(delta));
  xy += scatter * influence * (delta / max(length(delta), 1.) * 28. + jitter * 19.);
  gl_Position = vec4(xy * scale * 2.0 / viewport, 0., 1.);
  gl_PointSize = max(1., mix(2.23, 1.55, iris) * scale);
  tint = color;
}`
const fragmentSource = `
precision mediump float;
varying vec3 tint;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float r = dot(p,p);
  if (r > 1.) discard;
  vec3 n = vec3(p, sqrt(1.-r));
  float light = max(0., dot(n, vec3(-.35,-.45,.82)));
  gl_FragColor = vec4(tint * (.73 + .52*light) + .075*pow(light,8.), 1.);
}`

export function SpherePortrait({ still }: { still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const frozen = useRef(still)
  const center = useRef<() => void>()
  useEffect(() => { frozen.current = still; if (still) center.current?.() }, [still])

  useEffect(() => {
    const el = canvas.current!
    const gl = el.getContext('webgl', { alpha: true, antialias: true })
    if (!gl) { setFailed(true); return }
    const controller = new AbortController()
    const program = gl.createProgram()!
    const buffer = gl.createBuffer()
    const shaders = [vertexSource, fragmentSource].map((source, i) => {
      const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      return shader
    })
    gl.linkProgram(program)
    let count = 0, frame = 0, x = 0, y = 0
    const gaze = gl.getUniformLocation(program, 'gaze')
    const pointer = gl.getUniformLocation(program, 'pointer')
    const scatter = gl.getUniformLocation(program, 'scatter')
    let cursorX = 0, cursorY = 0, aimX = 0, aimY = 0, strength = 0, target = 0, lastTime = 0
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function draw() {
      frame = 0
      if (!count) return
      const now = performance.now()
      const dt = Math.min(50, now - lastTime)
      lastTime = now
      const ease = (value: number, goal: number, duration: number) =>
        Math.abs(value - goal) < .002 ? goal : goal + (value - goal) * Math.exp(-dt / duration)
      cursorX = ease(cursorX, aimX, 55)
      cursorY = ease(cursorY, aimY, 55)
      strength = ease(strength, target, target ? 85 : 145)
      gl!.uniform2f(pointer, cursorX, cursorY)
      gl!.uniform1f(scatter, strength)
      gl!.uniform2f(gaze, x, y)
      gl!.clear(gl!.COLOR_BUFFER_BIT)
      gl!.drawArrays(gl!.POINTS, 0, count)
      if (strength !== target || cursorX !== aimX || cursorY !== aimY) schedule()
    }
    function resize() {
      const dpr = Math.min(window.devicePixelRatio, 2)
      el.width = Math.max(1, Math.round(el.clientWidth * dpr))
      el.height = Math.max(1, Math.round(el.clientHeight * dpr))
      if (!count) return
      gl!.viewport(0, 0, el.width, el.height)
      gl!.uniform2f(gl!.getUniformLocation(program, 'viewport'), el.width, el.height)
      gl!.uniform1f(gl!.getUniformLocation(program, 'scale'), Math.min(el.width / 308, el.height / 315))
      schedule()
    }
    function move(event: PointerEvent) {
      if (frozen.current || !count) return
      const rect = el.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > innerHeight) return
      x = Math.tanh((event.clientX - rect.left - rect.width / 2) / (rect.width * .4))
      y = Math.tanh((rect.top + rect.height * .38 - event.clientY) / (rect.height * .4))
      if (event.target === el) {
        const scale = Math.min(rect.width / 308, rect.height / 315)
        aimX = (event.clientX - rect.left - rect.width / 2) / scale
        aimY = (rect.top + rect.height / 2 - event.clientY) / scale
        if (!strength) { cursorX = aimX; cursorY = aimY }
        target = 1
      } else target = 0
      schedule()
    }
    function release() { target = 0; schedule() }
    center.current = () => { x = y = target = strength = 0; schedule() }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    const options = { signal: controller.signal }
    window.addEventListener('pointermove', move, options)
    el.addEventListener('pointerleave', release, options)
    el.addEventListener('pointercancel', release, options)
    window.addEventListener('blur', release, options)
    el.addEventListener('webglcontextlost', () => { count = 0; setReady(false); setFailed(true) }, options)
    async function load() {
      const response = await fetch(modelUrl, options)
      if (!response.ok) return
      const data = unpackBust(await response.arrayBuffer())
      if (controller.signal.aborted || !gl!.getProgramParameter(program, gl!.LINK_STATUS)) return
      gl!.useProgram(program)
      gl!.enable(gl!.BLEND)
      gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA)
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer)
      gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.STATIC_DRAW)
      for (const [name, size, offset] of [['position', 3, 0], ['color', 3, 12], ['iris', 1, 24]] as const) {
        const location = gl!.getAttribLocation(program, name)
        gl!.enableVertexAttribArray(location)
        gl!.vertexAttribPointer(location, size, gl!.FLOAT, false, 28, offset)
      }
      count = data.length / 7
      resize()
      setReady(true)
    }
    load().catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => {
      controller.abort(); observer.disconnect(); cancelAnimationFrame(frame)
      center.current = undefined
      gl.deleteBuffer(buffer); gl.deleteProgram(program)
      shaders.forEach(shader => gl.deleteShader(shader))
    }
  }, [])
  return <div className="sphere-portrait" role="img" aria-label="A monochrome portrait of Fahmi sculpted from tiny spheres">
    {failed && <span className="sphere-portrait__status">Portrait preview unavailable</span>}
    {!ready && !failed && <span className="sphere-portrait__status">Rendering sphere portrait…</span>}
    <canvas ref={canvas} aria-hidden="true"/>
  </div>
}
