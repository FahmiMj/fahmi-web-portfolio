// Adapted from 21st.dev: alexperezcedeno/robot-hero. Only the 3D robot is kept (no nav, framer-motion or react-icons).
// Re-skinned to the site accent, motion slowed, pointer range reduced, texture map simplified.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const ACCENT = '#8a0002'
const HOT = new THREE.Color(ACCENT).multiplyScalar(2.5) // over-bright red for emissive parts

class HeartCurve extends THREE.Curve<THREE.Vector3> {
  constructor() { super() }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2
    const x = 16 * Math.sin(a) ** 3
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)
    return target.set(x * 0.002, (y + 6) * 0.002, 0)
  }
}
const heart = new HeartCurve()

function eyePath(s: number) {
  const w = 0.025, h = 0.035, r = 0.02, g = 0.005
  const v = (x: number, y: number) => new THREE.Vector3(x, s * y, 0)
  const p = new THREE.CurvePath<THREE.Vector3>()
  p.add(new THREE.LineCurve3(v(-w, g), v(-w, h - r)))
  p.add(new THREE.QuadraticBezierCurve3(v(-w, h - r), v(-w, h), v(-w + r, h)))
  p.add(new THREE.LineCurve3(v(-w + r, h), v(w - r, h)))
  p.add(new THREE.QuadraticBezierCurve3(v(w - r, h), v(w, h), v(w, h - r)))
  p.add(new THREE.LineCurve3(v(w, h - r), v(w, g)))
  return p
}
const topPath = eyePath(1)
const bottomPath = eyePath(-1)
const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ede7c7').multiplyScalar(2), toneMapped: false })
const heartMat = new THREE.MeshBasicMaterial({ color: HOT, toneMapped: false })
const ivory = new THREE.MeshStandardMaterial({ color: '#d8d1b5', roughness: 0.5 })
const tipMat = new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 3, toneMapped: false })
const headMat = new THREE.MeshStandardMaterial({ color: '#140700', roughness: 1 })
const neck = [[0.1, -0.05], [0.215, -0.05], [0.28, 0.02], [0.295, 0.045], [0.27, 0.055], [0.1, 0.055], [0.1, 0.055]].map(([x, y]) => new THREE.Vector2(x, y))

function Glass() {
  const uniforms = useMemo(() => ({ color: { value: HOT }, power: { value: 3.8 }, intensity: { value: 1.2 } }), [])
  return (
    <mesh>
      <sphereGeometry args={[0.3, 48, 48]} />
      <shaderMaterial uniforms={uniforms} transparent blending={THREE.AdditiveBlending} depthWrite={false}
        vertexShader={`varying vec3 n; varying vec3 v; void main(){ vec4 m = modelViewMatrix*vec4(position,1.0); v=-m.xyz; n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*m; }`}
        fragmentShader={`uniform vec3 color; uniform float power; uniform float intensity; varying vec3 n; varying vec3 v; void main(){ float f=pow(1.0-max(dot(normalize(v),normalize(n)),0.0),power); gl_FragColor=vec4(color,f*intensity); }`} />
    </mesh>
  )
}

function Eye({ x, rot, loved }: { x: number; rot: number; loved: React.MutableRefObject<boolean> }) {
  const g = useRef<THREE.Group>(null)
  const n = useRef<THREE.Group>(null)
  const h = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!g.current || !n.current || !h.current) return
    const l = loved.current
    n.current.visible = !l
    h.current.visible = l
    const c = clock.elapsedTime % 3.4
    const k = c < 0.45 && !l ? Math.max(0.05, 1 - Math.sin((c / 0.45) * Math.PI)) : 1
    g.current.scale.set(1.1, 1.1 * k, 1.1)
  })
  return (
    <group ref={g} position={[x, 0, 0]} rotation={[0, rot, 0]} scale={1.1}>
      <mesh ref={h} visible={false} material={heartMat}><tubeGeometry args={[heart, 64, 0.0035, 8, true]} /></mesh>
      <group ref={n}>
        <mesh material={eyeMat}><tubeGeometry args={[topPath, 20, 0.0035, 8, false]} /></mesh>
        <mesh material={eyeMat}><tubeGeometry args={[bottomPath, 20, 0.0035, 8, false]} /></mesh>
      </group>
    </group>
  )
}

function Ear({ x }: { x: number }) {
  const d = Math.sign(x)
  return (
    <group position={[x, 0, 0]} scale={1.3}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={ivory}><cylinderGeometry args={[0.04, 0.04, 0.025, 32]} /></mesh>
      <mesh position={[d * 0.012, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={ivory}><torusGeometry args={[0.032, 0.008, 16, 32]} /></mesh>
      <group position={[d * 0.015, 0.035, 0]} rotation={[-0.4, 0, 0]}>
        <mesh position={[0, 0.06, 0]} material={ivory}><cylinderGeometry args={[0.003, 0.003, 0.1, 8]} /></mesh>
        <mesh position={[0, 0.11, 0]} material={tipMat}><sphereGeometry args={[0.007, 16, 16]} /></mesh>
      </group>
    </group>
  )
}

export function Robot({ still }: { still: boolean }) {
  const invalidate = useThree(s => s.invalidate)
  const gl = useThree(s => s.gl)
  const ptr = useRef<{ x: number; y: number } | null>(null)
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const loved = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [map, setMap] = useState<THREE.CanvasTexture | null>(null)

  useEffect(() => {
    const t = setTimeout(() => {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 512
      const c = cv.getContext('2d')
      if (c) {
        c.fillStyle = '#dcdcdc'
        c.fillRect(0, 0, 512, 512)
        for (let i = 0; i < 9000; i++) {
          c.fillStyle = Math.random() > 0.15 ? '#2a2d33' : '#e4e4e4'
          c.beginPath(); c.arc(Math.random() * 512, Math.random() * 512, 0.5 + Math.random() * 1.5, 0, Math.PI * 2); c.fill()
        }
      }
      const tex = new THREE.CanvasTexture(cv)
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping
      tex.repeat.set(6, 3)
      setMap(tex)
      invalidate()
    }, 0)
    return () => clearTimeout(t)
  }, [invalidate])
  useEffect(() => () => map?.dispose(), [map])
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const move = (e: PointerEvent) => { ptr.current = { x: e.clientX, y: e.clientY } }
    const down = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
      if (Math.abs(dx) < r.width * 0.3 && Math.abs(dy) < r.height * 0.4) {
        loved.current = true
        clearTimeout(timer.current)
        timer.current = setTimeout(() => { loved.current = false }, 2000)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', down)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down) }
  }, [gl])

  const chassis = useMemo(() => new THREE.MeshStandardMaterial({ color: '#bdb59a', map, roughness: 1, envMapIntensity: 0 }), [map])
  useEffect(() => () => chassis.dispose(), [chassis])

  useFrame((s, delta) => {
    const b = body.current, h = head.current
    if (!b || !h || still) return
    const k = Math.min(delta, 0.1), L = THREE.MathUtils.lerp
    // gaze is measured from the head's own screen position, so a cursor over the robot means straight ahead
    const r = s.gl.domElement.getBoundingClientRect(), p = ptr.current
    const clamp = (v: number) => Math.max(-1, Math.min(1, v))
    const x = p ? clamp((p.x - (r.left + r.width / 2)) / (window.innerWidth / 2)) : 0
    const y = p ? clamp((r.top + r.height * 0.34 - p.y) / (window.innerHeight / 2)) : 0
    b.rotation.y = L(b.rotation.y, x * 0.14, 2 * k)
    b.rotation.x = L(b.rotation.x, -y * 0.1, 2 * k)
    b.rotation.z = L(b.rotation.z, -x * 0.05, 2 * k)
    h.rotation.y = L(h.rotation.y, x * 0.6, 3 * k)
    h.rotation.x = L(h.rotation.x, -y * 0.25, 3 * k)
    b.position.y = L(b.position.y, -0.3 + Math.sin(s.clock.elapsedTime * 0.8) * 0.015 + window.scrollY * 0.0008, 2 * k)
  })

  if (!map) return null
  return (
    <group scale={1.7} position={[0, 0.13, 0]}>
      <group ref={body} position={[0, -0.3, 0]}>
        <mesh material={chassis}><sphereGeometry args={[0.43, 64, 64, 0, Math.PI * 2, Math.PI * 0.15, Math.PI * 0.85]} /></mesh>
        <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} material={chassis}><torusGeometry args={[0.235, 0.025, 32, 64]} /></mesh>
        <mesh position={[0, 0.38, 0]} material={chassis}><latheGeometry args={[neck, 64]} /></mesh>
        <group ref={head} position={[0, 0.6, 0]}>
          <mesh material={headMat}><sphereGeometry args={[0.28, 64, 64]} /></mesh>
          <Glass />
          <group position={[0, -0.02, 0.29]}>
            <Eye x={-0.07} rot={-0.2} loved={loved} />
            <Eye x={0.07} rot={0.2} loved={loved} />
          </group>
          <Ear x={-0.29} />
          <Ear x={0.29} />
        </group>
      </group>
    </group>
  )
}
