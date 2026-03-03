import { defineStore } from 'pinia'
import { TETROMINOES } from '@/game/core/tetromino'
import type { PieceType, Shape } from '@/game/core/types'
import { sfx, setSfxEnabled, setSfxVolume } from '@/utils/sfx'

export const useGameStore = defineStore('game', {
  state: () => ({
    rows: 20,
    cols: 10,
    board: [] as number[][],
    score: 0,
    level: 0,
    lines: 0,
    maxLevel: 10,
    baseLevel: 0,
    highScore: 0,
    newRecord: false,
    playing: false,
    gameOver: false,
    paused: false,
    curType: null as PieceType | null,
    curRotation: 0,
    curX: 0,
    curY: 0,
    nextQueue: [] as PieceType[],
    intervalId: null as number | null,
    tickMs: 800,
    audioEnabled: true,
    audioVolume: 0.7,
  }),
  getters: {
    renderBoard(state): number[][] {
      const grid = state.board.map(r => r.slice())
      if (!state.curType) return grid
      const shape = TETROMINOES[state.curType].rotations[state.curRotation % 4]
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          const val = shape[r][c]
          if (!val) continue
          const x = state.curX + c
          const y = state.curY + r
          if (y >= 0 && y < state.rows && x >= 0 && x < state.cols) {
            grid[y][x] = val
          }
        }
      }
      return grid
    },
    nextShape(state): Shape | null {
      const n = state.nextQueue[0]
      if (!n) return null
      return TETROMINOES[n].rotations[0]
    },
  },
  actions: {
    loadHighScore() {
      try {
        const v = localStorage.getItem('tetris:highScore')
        this.highScore = v ? Math.max(0, parseInt(v)) : 0
      } catch {
        this.highScore = 0
      }
    },
    saveHighScore() {
      try {
        localStorage.setItem('tetris:highScore', String(this.highScore))
      } catch {
        /* ignore */
      }
    },
    newGame(startLevel?: number) {
      if (typeof startLevel === 'number') {
        this.baseLevel = Math.max(0, Math.min(this.maxLevel, startLevel))
      }
      this.loadHighScore()
      this.board = Array.from({ length: this.rows }, () => Array(this.cols).fill(0))
      this.score = 0
      this.level = this.baseLevel
      this.lines = 0
      this.newRecord = false
      this.playing = true
      this.gameOver = false
      this.paused = false
      this.nextQueue = []
      this.curType = null
      this.curRotation = 0
      this.curX = 0
      this.curY = 0
      this.stop()
      this.ensureNext()
      this.spawn()
      this.resetTimer()
      sfx('resume')
    },
    stop() {
      if (this.intervalId != null) {
        clearInterval(this.intervalId)
        this.intervalId = null
      }
    },
    setAudio(enabled: boolean, volume: number) {
      this.audioEnabled = enabled
      this.audioVolume = Math.max(0, Math.min(1, volume))
      setSfxEnabled(this.audioEnabled)
      setSfxVolume(this.audioVolume)
    },
    applySettings(payload: { level: number; audioEnabled: boolean; audioVolume: number }) {
      const lv = Math.max(0, Math.min(this.maxLevel, Math.floor(payload.level)))
      this.setAudio(payload.audioEnabled, payload.audioVolume)
      this.newGame(lv)
    },
    pause() {
      if (this.gameOver || this.paused) return
      this.paused = true
      this.playing = false
      this.stop()
      sfx('pause')
    },
    resume() {
      if (this.gameOver || !this.paused) return
      this.paused = false
      this.playing = true
      this.stop()
      this.intervalId = window.setInterval(() => this.tick(), this.tickMs)
      sfx('resume')
    },
    togglePause() {
      if (this.gameOver) return
      if (this.paused) this.resume()
      else this.pause()
    },
    clearField() {
      this.board = Array.from({ length: this.rows }, () => Array(this.cols).fill(0))
    },
    bag(): PieceType[] {
      const types: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']
      for (let i = types.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[types[i], types[j]] = [types[j], types[i]]
      }
      return types
    },
    ensureNext() {
      if (this.nextQueue.length === 0) {
        this.nextQueue = this.bag()
      }
    },
    currentShape(): Shape {
      if (!this.curType) return []
      return TETROMINOES[this.curType].rotations[this.curRotation % 4]
    },
    canPlace(x: number, y: number, rotation?: number, type?: PieceType | null): boolean {
      const rot = rotation ?? this.curRotation
      const t = type ?? this.curType
      if (!t) return false
      const shape = TETROMINOES[t].rotations[rot % 4]
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          const val = shape[r][c]
          if (!val) continue
          const nx = x + c
          const ny = y + r
          if (nx < 0 || nx >= this.cols || ny >= this.rows) return false
          if (ny >= 0) {
            if (this.board[ny][nx] !== 0) return false
          }
        }
      }
      return true
    },
    spawn(): boolean {
      this.ensureNext()
      const next = this.nextQueue.shift()!
      this.curType = next
      this.curRotation = 0
      this.ensureNext()
      const shape = this.currentShape()
      const width = shape[0].length
      this.curX = Math.floor((this.cols - width) / 2)
      this.curY = 0
      if (!this.canPlace(this.curX, this.curY, this.curRotation, this.curType)) {
        this.gameOver = true
        this.playing = false
        this.stop()
        this.handleGameOver()
        sfx('gameover')
        return false
      }
      return true
    },
    mergeCurrent() {
      if (!this.curType) return
      const shape = this.currentShape()
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          const val = shape[r][c]
          if (!val) continue
          const x = this.curX + c
          const y = this.curY + r
          if (y >= 0 && y < this.rows && x >= 0 && x < this.cols) {
            this.board[y][x] = val
          }
        }
      }
    },
    clearLines(): number {
      let cleared = 0
      for (let r = this.rows - 1; r >= 0; r--) {
        if (this.board[r].every(v => v !== 0)) {
          this.board.splice(r, 1)
          this.board.unshift(Array(this.cols).fill(0))
          cleared++
          r++
        }
      }
      return cleared
    },
    updateLevelAndScore(cleared: number) {
      if (cleared <= 0) return
      const table = [0, 40, 100, 300, 1200]
      const add = (table[cleared] || 0) * (this.level + 1)
      this.score += add
      this.lines += cleared
      const newLevel = this.baseLevel + Math.floor(this.lines / 10)
      const clamped = Math.min(this.maxLevel, newLevel)
      if (clamped !== this.level) {
        this.level = clamped
        this.resetTimer()
      }
    },
    resetTimer() {
      const base = 800
      const step = 60
      this.tickMs = Math.max(100, base - this.level * step)
      this.stop()
      if (!this.gameOver && !this.paused) {
        this.intervalId = window.setInterval(() => this.tick(), this.tickMs)
      }
    },
    lockPiece() {
      this.mergeCurrent()
      const cleared = this.clearLines()
      this.updateLevelAndScore(cleared)
      if (cleared > 0) sfx('clear')
      else sfx('lock')
      this.spawn()
    },
    tick() {
      if (!this.playing || !this.curType) return
      if (this.canPlace(this.curX, this.curY + 1)) {
        this.curY += 1
      } else {
        this.lockPiece()
      }
    },
    handleGameOver() {
      if (this.score > this.highScore) {
        this.highScore = this.score
        this.newRecord = true
        this.saveHighScore()
      } else {
        this.newRecord = false
      }
    },
    moveLeft() {
      if (!this.curType || !this.playing) return
      if (this.canPlace(this.curX - 1, this.curY)) { this.curX -= 1; sfx('move') }
    },
    moveRight() {
      if (!this.curType || !this.playing) return
      if (this.canPlace(this.curX + 1, this.curY)) { this.curX += 1; sfx('move') }
    },
    softDrop() {
      if (!this.curType || !this.playing) return
      if (this.canPlace(this.curX, this.curY + 1)) { this.curY += 1; sfx('drop') }
      else {
        this.lockPiece()
      }
    },
    hardDrop() {
      if (!this.curType || !this.playing) return
      while (this.canPlace(this.curX, this.curY + 1)) {
        this.curY += 1
      }
      this.lockPiece()
    },
    rotateCW() {
      if (!this.curType || !this.playing) return
      const nextR = (this.curRotation + 1) % 4
      if (this.canPlace(this.curX, this.curY, nextR)) {
        this.curRotation = nextR
        sfx('rotate')
      }
    },
    rotateCCW() {
      if (!this.curType || !this.playing) return
      const nextR = (this.curRotation + 3) % 4
      if (this.canPlace(this.curX, this.curY, nextR)) {
        this.curRotation = nextR
        sfx('rotate')
      }
    },
  },
})
