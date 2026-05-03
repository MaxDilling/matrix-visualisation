import * as THREE from 'three'
import { Text, Billboard } from '@react-three/drei'

interface Arrow3DProps {
  from?: [number, number, number]
  to: [number, number, number]
  color: string
  opacity?: number
  label?: string
  radius?: number
}

export function Arrow3D({
  from = [0, 0, 0],
  to,
  color,
  opacity = 1,
  label,
  radius = 0.022,
}: Arrow3DProps) {
  const fromV = new THREE.Vector3(...from)
  const toV = new THREE.Vector3(...to)
  const dir = toV.clone().sub(fromV)
  const len = dir.length()

  if (len < 0.03) return null

  const norm = dir.clone().normalize()
  const q = new THREE.Quaternion()
  const yAxis = new THREE.Vector3(0, 1, 0)

  if (norm.y < -0.9999) {
    q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI)
  } else {
    q.setFromUnitVectors(yAxis, norm)
  }

  const headLen = Math.min(0.22, len * 0.32)
  const shaftLen = Math.max(0.01, len - headLen)
  const headRadius = radius * 2.8

  const shaftPos = fromV
    .clone()
    .add(norm.clone().multiplyScalar(shaftLen / 2))
    .toArray() as [number, number, number]
  const headPos = fromV
    .clone()
    .add(norm.clone().multiplyScalar(shaftLen + headLen / 2))
    .toArray() as [number, number, number]
  const labelPos = toV
    .clone()
    .add(norm.clone().multiplyScalar(0.22))
    .toArray() as [number, number, number]

  const transparent = opacity < 0.99

  return (
    <group>
      <mesh position={shaftPos} quaternion={q}>
        <cylinderGeometry args={[radius, radius, shaftLen, 8, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.75}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <mesh position={headPos} quaternion={q}>
        <coneGeometry args={[headRadius, headLen, 8, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.75}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      {label && (
        <Billboard position={labelPos}>
          <Text
            fontSize={0.18}
            color={color}
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.016}
            outlineColor="#000000"
            renderOrder={10}
          >
            {label}
          </Text>
        </Billboard>
      )}
    </group>
  )
}
