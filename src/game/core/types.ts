export type Cell = number
export type PieceType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z'
export type Point = { x: number; y: number }
export type Matrix = number[][]
export type Shape = Matrix
export type Board = {
  rows: number
  cols: number
  grid: Matrix
}
export type Tetromino = {
  type: PieceType
  rotations: Shape[]
}
