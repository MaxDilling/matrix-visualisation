import { formatEigenvalue, formatNum, det3, trace3, vecLen, charPolyStr, type EigenEntry } from '@/lib/math'

const EIGEN_COLORS = ['#ffd700', '#ff9500', '#da70d6']

interface EigenPanelProps {
  matrix: number[][]
  eigens: EigenEntry[]
}

export function EigenPanel({ matrix, eigens }: EigenPanelProps) {
  const det = det3(matrix)
  const tr = trace3(matrix)

  return (
    <div className="space-y-3">
      {/* Det + Trace */}
      <div className="grid grid-cols-2 gap-2">
        <Stat
          label="det(M)"
          value={formatNum(det)}
          color={Math.abs(det) < 1e-9 ? '#ffd700' : det < 0 ? '#fc4445' : '#3fcf8e'}
          title={
            Math.abs(det) < 1e-9
              ? 'Singular matrix — no inverse'
              : det < 0
                ? 'Orientation reversed'
                : 'Orientation preserved'
          }
        />
        <Stat
          label="tr(M)"
          value={formatNum(tr)}
          color="#8888cc"
          title="Trace = sum of eigenvalues"
        />
      </div>

      {/* Characteristic polynomial */}
      <div className="bg-[#0b0b20] border border-[#1a1a38] rounded-lg p-2.5">
        <div className="text-[10px] text-[#6b7280] mb-1.5 uppercase tracking-wider">
          Characteristic Polynomial p(λ)
        </div>
        <div className="text-[11px] font-mono text-[#9090cc] leading-relaxed break-all">
          {charPolyStr(matrix)}
        </div>
      </div>

      {/* Eigenvalues */}
      <div>
        <div className="text-xs text-[#6b7280] uppercase tracking-wider mb-2">
          Eigenvalues & Eigenvectors
        </div>
        {eigens.length === 0 ? (
          <p className="text-xs text-[#4a4a6a] italic">Computation failed</p>
        ) : (
          <div className="space-y-2">
            {eigens.map((e, i) => (
              <EigenRow key={i} entry={e} index={i} color={EIGEN_COLORS[i % EIGEN_COLORS.length]} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  color,
  title,
}: {
  label: string
  value: string
  color: string
  title: string
}) {
  return (
    <div
      title={title}
      className="bg-[#0b0b20] border border-[#1a1a38] rounded-lg p-2.5 cursor-help"
    >
      <div className="text-[10px] text-[#6b7280] mb-0.5">{label}</div>
      <div className="text-base font-mono font-semibold" style={{ color }}>
        {value}
      </div>
    </div>
  )
}

function EigenRow({ entry, index, color }: { entry: EigenEntry; index: number; color: string }) {
  const vectorNorm = vecLen(entry.vector)
  const normalized = vectorNorm > 1e-10 ? entry.vector.map((v) => v / vectorNorm) : entry.vector

  return (
    <div className="bg-[#0b0b20] border border-[#1a1a38] rounded-lg p-2.5">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-mono" style={{ color }}>
          λ{index + 1} = <span className="font-semibold">{formatEigenvalue(entry.value)}</span>
        </span>
        <span
          className={`text-[10px] px-1.5 py-0.5 rounded ${
            entry.isReal ? 'bg-[#1a2a1a] text-[#4dbb6d]' : 'bg-[#3a1a1a] text-[#ff6b6b]'
          }`}
        >
          {entry.isReal ? 'real' : 'complex'}
        </span>
      </div>
      {entry.isReal ? (
        <div className="text-[11px] text-[#8888aa] font-mono">
          v{index + 1} = ({normalized.map((v) => formatNum(v, 2)).join(', ')})
        </div>
      ) : (
        <div className="text-[11px] text-[#6b6b8a] italic">
          complex — not visualized
        </div>
      )}
    </div>
  )
}
