import { useState, useEffect } from 'react'
import { IDENTITY } from '@/lib/math'

interface MatrixInputProps {
  matrix: number[][]
  onChange: (matrix: number[][]) => void
}

export function MatrixInput({ matrix, onChange }: MatrixInputProps) {
  const [raw, setRaw] = useState<string[][]>(() =>
    matrix.map((row) => row.map((v) => String(parseFloat(v.toFixed(4)))))
  )

  useEffect(() => {
    setRaw(matrix.map((row) => row.map((v) => String(parseFloat(v.toFixed(4))))))
  }, [matrix])

  function handleChange(r: number, c: number, val: string) {
    const next = raw.map((row) => [...row])
    next[r][c] = val
    setRaw(next)

    const num = parseFloat(val)
    if (!isNaN(num) && val.trim() !== '' && !val.endsWith('.') && !val.endsWith('-')) {
      const nextMatrix = matrix.map((row) => [...row])
      nextMatrix[r][c] = num
      onChange(nextMatrix)
    }
  }

  function handleBlur(r: number, c: number) {
    const num = parseFloat(raw[r][c])
    const fallback = isNaN(num) ? 0 : num
    const next = raw.map((row) => [...row])
    next[r][c] = String(fallback)
    setRaw(next)
    if (isNaN(num)) {
      const nextMatrix = matrix.map((row) => [...row])
      nextMatrix[r][c] = 0
      onChange(nextMatrix)
    }
  }

  const isIdentity = IDENTITY.every((row, i) => row.every((v, j) => Math.abs(v - matrix[i][j]) < 1e-10))

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-[#6b7280] uppercase tracking-wider">Matrix M</span>
        {!isIdentity && (
          <button
            onClick={() => onChange(IDENTITY)}
            className="text-xs text-[#6b7280] hover:text-[#a78bfa] transition-colors"
          >
            reset
          </button>
        )}
      </div>

      {/* Matrix brackets + grid */}
      <div className="flex items-center gap-1">
        {/* Left bracket */}
        <div className="flex flex-col justify-between h-[96px] text-[#4a4a7a] text-2xl select-none">
          <span>⎡</span>
          <span>⎢</span>
          <span>⎣</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 flex-1">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <input
                key={`${r}-${c}`}
                type="number"
                value={raw[r][c]}
                onChange={(e) => handleChange(r, c, e.target.value)}
                onBlur={() => handleBlur(r, c)}
                onFocus={(e) => e.target.select()}
                step="0.1"
                className="w-full text-center text-sm bg-[#0e0e22] border border-[#1f2050] rounded-md
                  text-[#e2e2f0] py-1.5 px-1 focus:outline-none focus:border-[#7c3aed]
                  focus:ring-1 focus:ring-[#7c3aed]/30 transition-colors
                  hover:border-[#2a2a60]"
              />
            ))
          )}
        </div>

        {/* Right bracket */}
        <div className="flex flex-col justify-between h-[96px] text-[#4a4a7a] text-2xl select-none">
          <span>⎤</span>
          <span>⎥</span>
          <span>⎦</span>
        </div>
      </div>
    </div>
  )
}
