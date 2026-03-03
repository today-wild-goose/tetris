import type { Matrix } from './types'

export function createBoard(rows: number, cols: number): Matrix {
  return Array.from({ length: rows }, () => Array(cols).fill(0))
}

export function cloneBoard(b: Matrix): Matrix {
  return b.map(r => r.slice())
}
