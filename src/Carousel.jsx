import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { RigidBody, CylinderCollider } from '@react-three/rapier'

// Party photo album: three rings of photos revolving around a neon pole, between the coffee table and the pool table.
const PHOTOS = Array.from({ length: 21 }, (_, i) => `./album/${String(i + 1).padStart(2, '0')}.webp`)
const TIERS = 3, R = 0.75, PH = 0.32
export const CAROUSEL = [-0.4, -4.0]

export default function Carousel() {
  const maps = useTexture(PHOTOS)
  maps.forEach((m) => { m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4 })
  const rings = useRef([])
  const per = Math.ceil(PHOTOS.length / TIERS)
  const tiers = useMemo(() => Array.from({ length: TIERS }, (_, t) => maps.slice(t * per, t * per + per)), [maps, per])
  // alternate directions so the rings counter-rotate
  useFrame((_, dt) => rings.current.forEach((g, t) => g && (g.rotation.y += dt * (t % 2 ? -0.18 : 0.22))))
  const [x, z] = CAROUSEL
  return (
    <group position={[x, 0, z]}>
      {/* keeps the player outside the ring */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[1.3, R - 0.05]} position={[0, 1.3, 0]} />
      </RigidBody>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[R * 0.7, R * 0.75, 0.08, 40]} />
        <meshStandardMaterial color="#1a1412" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.33, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 2.6, 12]} />
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.3} />
      </mesh>
      {tiers.map((list, t) => (
        <group key={t} ref={(g) => (rings.current[t] = g)} position-y={1.15 + t * 0.4} rotation-y={t * 0.4}>
          <mesh rotation-x={Math.PI / 2} position-y={PH / 2 + 0.03}>
            <torusGeometry args={[R * 0.96, 0.006, 6, 64]} />
            <meshBasicMaterial color={t === 1 ? '#5be3ff' : '#ff2f8e'} toneMapped={false} />
          </mesh>
          {list.map((map, i) => {
            const a = (i / list.length) * Math.PI * 2
            const w = Math.min(0.6, (PH * map.image.width) / map.image.height)
            return (
              <group key={i} rotation-y={a}>
                <mesh position-z={R}>
                  <planeGeometry args={[w, PH]} />
                  {/* unlit like the TV; slightly dimmed so bright shots do not bloom */}
                  <meshBasicMaterial map={map} color="#e6e6e6" toneMapped={false} />
                </mesh>
                <mesh position-z={R - 0.004} rotation-y={Math.PI}>
                  <planeGeometry args={[w + 0.02, PH + 0.02]} />
                  <meshStandardMaterial color="#120c0a" />
                </mesh>
              </group>
            )
          })}
        </group>
      ))}
    </group>
  )
}
