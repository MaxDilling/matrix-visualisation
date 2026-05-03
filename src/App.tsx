import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { computeEigens, PRESETS } from '@/lib/math'
import { Scene3D, type ShapeMode } from '@/components/Scene3D'
import { MatrixInput } from '@/components/MatrixInput'
import { EigenPanel } from '@/components/EigenPanel'

const PRESET_KEYS = Object.keys(PRESETS)
const ANIM_DURATION = 1.6

function Toggle({
  checked,
  onChange,
  label,
  color,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  color?: string
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-md border transition-all cursor-pointer ${
        checked
          ? 'border-[#2a2a60] bg-[#0e0e2a] text-[#e2e2f0]'
          : 'border-[#17172a] bg-transparent text-[#4a4a6a] hover:text-[#7070aa]'
      }`}
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ background: checked ? (color ?? '#7c3aed') : '#2a2a4a' }}
      />
      {label}
    </button>
  )
}

function ShapeButton({
  active,
  onClick,
  label,
}: {
  active: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={`text-[11px] px-3 py-1.5 rounded-md border transition-all cursor-pointer ${
        active
          ? 'bg-[#1e1040] border-[#7c3aed] text-[#a78bfa]'
          : 'bg-transparent border-[#17172a] text-[#4a4a6a] hover:border-[#2a2a5a] hover:text-[#9090b0]'
      }`}
    >
      {label}
    </button>
  )
}

export default function App() {
  const [matrix, setMatrix] = useState<number[][]>(PRESETS.symm.matrix)
  const [t, setT] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showEigen, setShowEigen] = useState(true)
  const [showGrid, setShowGrid] = useState(true)
  const [showAxes, setShowAxes] = useState(true)
  const [showGhosts, setShowGhosts] = useState(true)
  const [shape, setShape] = useState<ShapeMode>('none')
  const [activePreset, setActivePreset] = useState<string | null>('symm')

  const animRef = useRef<number>(0)
  const startTimeRef = useRef(0)
  const startTRef = useRef(0)

  const eigens = useMemo(() => computeEigens(matrix), [matrix])

  const stopAnim = useCallback(() => {
    cancelAnimationFrame(animRef.current)
    setIsPlaying(false)
  }, [])

  useEffect(() => {
    if (!isPlaying) return

    startTimeRef.current = performance.now()
    startTRef.current = t > 0.99 ? 0 : t

    const animate = (now: number) => {
      const elapsed = (now - startTimeRef.current) / 1000
      const newT = Math.min(1, startTRef.current + elapsed / ANIM_DURATION)
      setT(newT)
      if (newT < 1) {
        animRef.current = requestAnimationFrame(animate)
      } else {
        setIsPlaying(false)
      }
    }

    animRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animRef.current)
  }, [isPlaying]) // eslint-disable-line react-hooks/exhaustive-deps

  function handlePreset(key: string) {
    setMatrix(PRESETS[key].matrix)
    setT(0)
    setActivePreset(key)
    stopAnim()
  }

  function handleMatrixChange(m: number[][]) {
    setMatrix(m)
    setActivePreset(null)
  }

  function handlePlay() {
    if (isPlaying) {
      stopAnim()
    } else {
      if (t > 0.99) setT(0)
      setIsPlaying(true)
    }
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Sidebar */}
      <aside className="w-75 shrink-0 flex flex-col bg-[#090915] border-r border-[#12122a] overflow-y-auto">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#12122a]">
          <h1 className="text-sm font-semibold text-[#e2e2f0] tracking-tight">
            Matrix Visualizer
          </h1>
          <p className="text-[11px] text-[#4a4a6a] mt-0.5">3×3 Transformation Matrices</p>
        </div>

        <div className="flex-1 px-4 py-4 space-y-5">
          {/* Matrix Input */}
          <MatrixInput matrix={matrix} onChange={handleMatrixChange} />

          {/* Presets */}
          <div>
            <div className="text-xs text-[#6b7280] uppercase tracking-wider mb-2">Presets</div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_KEYS.map((key) => (
                <button
                  key={key}
                  onClick={() => handlePreset(key)}
                  className={`text-[11px] px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                    activePreset === key
                      ? 'bg-[#1e1040] border-[#7c3aed] text-[#a78bfa]'
                      : 'bg-transparent border-[#17172a] text-[#6b7280] hover:border-[#2a2a5a] hover:text-[#9090b0]'
                  }`}
                >
                  {PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#12122a]" />

          {/* Animation */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[#6b7280] uppercase tracking-wider">Animation</span>
              <span className="text-xs font-mono text-[#6b7280]">t = {t.toFixed(2)}</span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(t * 100)}
              onChange={(e) => {
                stopAnim()
                setT(e.target.valueAsNumber / 100)
              }}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer mb-3
                bg-[#1a1a38] accent-[#7c3aed]"
            />

            <div className="flex gap-2">
              <button
                onClick={handlePlay}
                className={`flex-1 text-xs py-2 rounded-md border font-medium transition-all cursor-pointer ${
                  isPlaying
                    ? 'bg-[#1a0a30] border-[#7c3aed] text-[#a78bfa]'
                    : 'bg-[#12122a] border-[#1f1f40] text-[#e2e2f0] hover:border-[#7c3aed] hover:text-[#a78bfa]'
                }`}
              >
                {isPlaying ? '⏸ Pause' : t > 0.99 ? '↺ Replay' : '▶ Play'}
              </button>
              <button
                onClick={() => { stopAnim(); setT(0) }}
                className="px-3 text-xs py-2 rounded-md border border-[#1f1f40]
                  text-[#6b7280] hover:text-[#9090b0] hover:border-[#2a2a5a] transition-all cursor-pointer"
              >
                ⏮
              </button>
              <button
                onClick={() => { stopAnim(); setT(1) }}
                className="px-3 text-xs py-2 rounded-md border border-[#1f1f40]
                  text-[#6b7280] hover:text-[#9090b0] hover:border-[#2a2a5a] transition-all cursor-pointer"
              >
                ⏭
              </button>
            </div>
          </div>

          <div className="border-t border-[#12122a]" />

          {/* Display Toggles */}
          <div>
            <div className="text-xs text-[#6b7280] uppercase tracking-wider mb-2">Display</div>
            <div className="flex flex-wrap gap-2">
              <Toggle checked={showEigen} onChange={setShowEigen} label="Eigenvectors" color="#ffd700" />
              <Toggle checked={showGhosts} onChange={setShowGhosts} label="Origin" color="#4a4a8a" />
              <Toggle checked={showGrid} onChange={setShowGrid} label="Grid" color="#1a1a50" />
              <Toggle checked={showAxes} onChange={setShowAxes} label="Axes" color="#5555aa" />
            </div>
          </div>

          {/* Shape Selection */}
          <div>
            <div className="text-xs text-[#6b7280] uppercase tracking-wider mb-2">Shape</div>
            <div className="flex gap-2">
              <ShapeButton active={shape === 'none'} onClick={() => setShape('none')} label="None" />
              <ShapeButton active={shape === 'sphere'} onClick={() => setShape('sphere')} label="Sphere" />
              <ShapeButton active={shape === 'cube'} onClick={() => setShape('cube')} label="Cube" />
            </div>
          </div>

          <div className="border-t border-[#12122a]" />

          {/* Eigen Panel */}
          <EigenPanel matrix={matrix} eigens={eigens} />

          {/* Legend */}
          <div className="border-t border-[#12122a] pt-4 pb-4">
            <div className="text-xs text-[#6b7280] uppercase tracking-wider mb-2">Legend</div>
            <div className="space-y-1.5">
              {[
                { color: '#fc4445', label: 'î — Basis X' },
                { color: '#3fcf8e', label: 'ĵ — Basis Y' },
                { color: '#4d9fff', label: 'k̂ — Basis Z' },
                { color: '#ffd700', label: 'v₁ — Eigenvector 1' },
                { color: '#ff9500', label: 'v₂ — Eigenvector 2' },
                { color: '#da70d6', label: 'v₃ — Eigenvector 3' },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="w-3 h-0.5 rounded-full" style={{ background: color }} />
                  <span className="text-[11px] text-[#5a5a7a]">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* 3D Canvas */}
      <main className="flex-1 relative">
        <Scene3D
          matrix={matrix}
          t={t}
          showEigen={showEigen}
          showGrid={showGrid}
          showAxes={showAxes}
          showGhosts={showGhosts}
          shape={shape}
          eigens={eigens}
        />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] text-[#1e1e38] pointer-events-none select-none">
          Drag to rotate · Scroll to zoom
        </div>
      </main>
    </div>
  )
}
