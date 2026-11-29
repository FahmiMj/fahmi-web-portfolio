import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { Robot } from './Robot'

export default function Scene({ still }: { still: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={still ? 'demand' : 'always'} camera={{ position: [0, 0, 5.5], fov: 40 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.9} color="#ede7c7" />
      <pointLight position={[-4, 1, -3]} intensity={150} color="#8a0002" />
      <directionalLight position={[4, 2, 4]} intensity={1.2} color="#ede7c7" />
      <hemisphereLight args={['#e7ffd3', '#596c53', 1.4]} />
      <Robot still={still} />
      <ContactShadows position={[0, -1.15, 0]} opacity={0.5} scale={8} blur={2.8} far={4} color="#000000" />
    </Canvas>
  )
}
