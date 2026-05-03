import { eigs, matrix as mathMatrix } from 'mathjs'

export const IDENTITY: number[][] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]

export type ComplexNum = { re: number; im: number }

export type EigenEntry = {
  value: number | ComplexNum
  vector: number[]
  isReal: boolean
}

export function computeEigens(m: number[][]): EigenEntry[] {
  try {
    const result = eigs(mathMatrix(m), { eigenvectors: true })
    const evs = (result as { eigenvectors?: { value: unknown; vector: { toArray: () => unknown[] } }[] }).eigenvectors
    if (!evs) return []

    return evs.map(({ value, vector }) => {
      const isComplexObj = typeof value === 'object' && value !== null && 'im' in value
      const asComplex = value as { re: number; im: number }
      const isReal = !isComplexObj || Math.abs(asComplex.im) < 1e-8

      const realValue: number | ComplexNum = isReal
        ? isComplexObj
          ? asComplex.re
          : (value as number)
        : { re: asComplex.re, im: asComplex.im }

      const vectorArray = vector.toArray()
      const realVector = vectorArray.map((v) => {
        if (typeof v === 'number') return v
        const c = v as { re: number }
        return c.re
      })

      return { value: realValue, vector: realVector, isReal }
    })
  } catch {
    return []
  }
}

export function lerpMatrix(a: number[][], b: number[][], t: number): number[][] {
  return a.map((row, i) => row.map((v, j) => v + (b[i][j] - v) * t))
}

export function applyMatrix(
  m: number[][],
  v: [number, number, number],
): [number, number, number] {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ]
}

export function vecLen(v: number[]): number {
  return Math.sqrt(v.reduce((s, x) => s + x * x, 0))
}

export function normalize(v: number[]): number[] {
  const len = vecLen(v)
  return len < 1e-10 ? [0, 0, 0] : v.map((x) => x / len)
}

export function det3(m: number[][]): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  )
}

export function trace3(m: number[][]): number {
  return m[0][0] + m[1][1] + m[2][2]
}

export function formatNum(v: number, digits = 3): string {
  const rounded = parseFloat(v.toFixed(digits))
  return rounded.toString()
}

export function formatEigenvalue(v: number | ComplexNum, digits = 3): string {
  if (typeof v === 'number') return formatNum(v, digits)
  const re = formatNum(v.re, digits)
  const im = formatNum(Math.abs(v.im), digits)
  if (Math.abs(v.im) < 1e-6) return re
  return `${re} ${v.im >= 0 ? '+' : '−'} ${im}i`
}

export function charPolyStr(m: number[][]): string {
  const c2 = trace3(m)
  const c1 =
    m[0][0] * m[1][1] - m[0][1] * m[1][0] +
    m[0][0] * m[2][2] - m[0][2] * m[2][0] +
    m[1][1] * m[2][2] - m[1][2] * m[2][1]
  const c0 = det3(m)

  function term(coeff: number, varPart: string): string {
    const r = parseFloat(coeff.toFixed(3))
    if (Math.abs(r) < 1e-9) return ''
    const sign = r < 0 ? ' − ' : ' + '
    const absV = Math.abs(r)
    const numStr = absV === 1 && varPart !== '' ? '' : formatNum(absV, 3)
    return `${sign}${numStr}${varPart}`
  }

  return 'λ³' + term(-c2, 'λ²') + term(c1, 'λ') + term(-c0, '') + ' = 0'
}

export const PRESETS: Record<string, { label: string; matrix: number[][] }> = {
  identity: { label: 'Identity', matrix: IDENTITY },
  scale2: {
    label: 'Scale ×2',
    matrix: [
      [2, 0, 0],
      [0, 2, 0],
      [0, 0, 2],
    ],
  },
  scaleNonUniform: {
    label: 'Non-uniform',
    matrix: [
      [2, 0, 0],
      [0, 0.5, 0],
      [0, 0, 1],
    ],
  },
  rotX90: {
    label: 'Rot. X 90°',
    matrix: [
      [1, 0, 0],
      [0, 0, -1],
      [0, 1, 0],
    ],
  },
  rotY45: {
    label: 'Rot. Y 45°',
    matrix: [
      [Math.SQRT1_2, 0, Math.SQRT1_2],
      [0, 1, 0],
      [-Math.SQRT1_2, 0, Math.SQRT1_2],
    ],
  },
  rotZ90: {
    label: 'Rot. Z 90°',
    matrix: [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
  },
  shear: {
    label: 'Shear',
    matrix: [
      [1, 1, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  },
  projXY: {
    label: 'Proj. → XY',
    matrix: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
  },
  reflXY: {
    label: 'Refl. XY',
    matrix: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, -1],
    ],
  },
  symm: {
    label: 'Symmetric',
    matrix: [
      [2, 1, 0],
      [1, 2, 1],
      [0, 1, 2],
    ],
  },
}
