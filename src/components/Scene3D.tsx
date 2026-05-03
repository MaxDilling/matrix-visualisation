import { useMemo } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, GizmoHelper, GizmoViewport, Line } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { IDENTITY, lerpMatrix, applyMatrix, normalize, type EigenEntry } from '@/lib/math'
import { Arrow3D } from './Arrow3D'

const BASIS_COLORS = ['#fc4445', '#3fcf8e', '#4d9fff'] as const
const BASIS_LABELS = ['î', 'ĵ', 'k̂'] as const
const EIGEN_COLORS = ['#ffd700', '#ff9500', '#da70d6'] as const
const AXIS_EXTENT = 5

function fibonacciSphere(n: number): [number, number, number][] {
  const pts: [number, number, number][] = []
  const phi = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = phi * i
    pts.push([r * Math.cos(theta), y, r * Math.sin(theta)])
  }
  return pts
}

function TransformedSphere({ matrix, t }: { matrix: number[][]; t: number }) {
  const spherePts = useMemo(() => fibonacciSphere(900), [])
  const geo = useMemo(() => {
    const current = lerpMatrix(IDENTITY, matrix, t)
    const pos = new Float32Array(spherePts.length * 3)
    spherePts.forEach((p, i) => {
      const tp = applyMatrix(current, p)
      pos[i * 3] = tp[0]; pos[i * 3 + 1] = tp[1]; pos[i * 3 + 2] = tp[2]
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [matrix, t, spherePts])

  return (
    <points geometry={geo}>
      <pointsMaterial size={0.048} color="#7858c8" transparent opacity={0.6} sizeAttenuation />
    </points>
  )
}

const CUBE_VERTS: [number, number, number][] = [
  [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
  [-0.5, -0.5,  0.5], [0.5, -0.5,  0.5], [0.5, 0.5,  0.5], [-0.5, 0.5,  0.5],
]
const CUBE_EDGES = [
  [0,1],[1,2],[2,3],[3,0],
  [4,5],[5,6],[6,7],[7,4],
  [0,4],[1,5],[2,6],[3,7],
]

function TransformedCube({ matrix, t }: { matrix: number[][]; t: number }) {
  const geo = useMemo(() => {
    const current = lerpMatrix(IDENTITY, matrix, t)
    const tv = CUBE_VERTS.map((v) => applyMatrix(current, v))
    const pos = new Float32Array(CUBE_EDGES.length * 6)
    CUBE_EDGES.forEach(([a, b], i) => {
      const va = tv[a]; const vb = tv[b]
      pos[i*6]=va[0]; pos[i*6+1]=va[1]; pos[i*6+2]=va[2]
      pos[i*6+3]=vb[0]; pos[i*6+4]=vb[1]; pos[i*6+5]=vb[2]
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [matrix, t])

  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#8060c8" transparent opacity={0.65} />
    </lineSegments>
  )
}

function CoordinateAxes() {
  return (
    <>
      <Line
        points={[[-AXIS_EXTENT, 0, 0], [AXIS_EXTENT, 0, 0]]}
        color="#fc4445"
        lineWidth={0.7}
        transparent
        opacity={0.22}
        dashed={false}
      />
      <Line
        points={[[0, -AXIS_EXTENT, 0], [0, AXIS_EXTENT, 0]]}
        color="#3fcf8e"
        lineWidth={0.7}
        transparent
        opacity={0.22}
        dashed={false}
      />
      <Line
        points={[[0, 0, -AXIS_EXTENT], [0, 0, AXIS_EXTENT]]}
        color="#4d9fff"
        lineWidth={0.7}
        transparent
        opacity={0.22}
        dashed={false}
      />
    </>
  )
}

export type ShapeMode = 'none' | 'sphere' | 'cube'

export interface SceneProps {
  matrix: number[][]
  t: number
  showEigen: boolean
  showGrid: boolean
  showAxes: boolean
  showGhosts: boolean
  shape: ShapeMode
  eigens: EigenEntry[]
}

function SceneContent({
  matrix, t, showEigen, showGrid, showAxes, showGhosts, shape, eigens,
}: SceneProps) {
  const current = lerpMatrix(IDENTITY, matrix, t)
  const cols = [0, 1, 2].map(
    (i) => [current[0][i], current[1][i], current[2][i]] as [number, number, number],
  )
  const realEigens = eigens.filter((e) => e.isReal)

  return (
    <>
      <color attach="background" args={['#08080f']} />
      <fog attach="fog" args={['#08080f', 20, 38]} />

      <ambientLight intensity={0.18} />
      <directionalLight position={[5, 8, 5]} intensity={0.35} />

      {showGrid && <gridHelper args={[24, 24, '#2a2a60', '#1a1a48']} />}

      {showAxes && <CoordinateAxes />}

      {/* Origin dot */}
      <mesh>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
      </mesh>

      {/* Ghost basis vectors — zeigen den Ursprung der Basisvektoren */}
      {showGhosts &&
        BASIS_COLORS.map((color, i) => {
          const orig: [number, number, number] = [i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0]
          return <Arrow3D key={`ghost-${i}`} to={orig} color={color} opacity={0.14} radius={0.013} />
        })}

      {/* Animated basis vectors */}
      {BASIS_COLORS.map((color, i) => (
        <Arrow3D key={`basis-${i}`} to={cols[i]} color={color} label={BASIS_LABELS[i]} radius={0.024} />
      ))}

      {/* Eigenvectors */}
      {showEigen && realEigens.map((e, i) => {
        const norm = normalize(e.vector) as [number, number, number]
        const eigenLen = typeof e.value === 'number' ? Math.abs(e.value) : 1
        const scale = Math.max(0.4, Math.min(2.8, eigenLen))
        const scaled: [number, number, number] = [norm[0] * scale, norm[1] * scale, norm[2] * scale]
        return (
          <Arrow3D
            key={`eigen-${i}`}
            to={scaled}
            color={EIGEN_COLORS[i % EIGEN_COLORS.length]}
            label={`v${i + 1}`}
            radius={0.03}
          />
        )
      })}

      {shape === 'sphere' && <TransformedSphere matrix={matrix} t={t} />}
      {shape === 'cube' && <TransformedCube matrix={matrix} t={t} />}

      <OrbitControls enableDamping dampingFactor={0.05} minDistance={2} maxDistance={28} makeDefault />

      <GizmoHelper alignment="bottom-right" margin={[72, 72]}>
        <GizmoViewport axisColors={['#fc4445', '#3fcf8e', '#4d9fff']} labelColor="white" />
      </GizmoHelper>

      <EffectComposer>
        <Bloom luminanceThreshold={0.42} intensity={1.1} radius={0.48} mipmapBlur />
      </EffectComposer>
    </>
  )
}

export function Scene3D(props: SceneProps) {
  return (
    <Canvas camera={{ position: [4.5, 3.5, 5.2], fov: 50 }} dpr={[1, 2]} gl={{ antialias: true }}>
      <SceneContent {...props} />
    </Canvas>
  )
}
