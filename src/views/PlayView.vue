<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useGameStore } from '../stores/game'
const store = useGameStore()
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') store.moveLeft()
  else if (e.key === 'ArrowRight') store.moveRight()
  else if (e.key === 'ArrowDown') store.softDrop()
  else if (e.key === ' ') store.hardDrop()
  else if (e.key === 'ArrowUp') store.rotateCW()
  else if (e.key === 'z' || e.key === 'Z') store.rotateCCW()
}
const settingsVisible = ref(false)
const form = reactive({
  level: 0,
  audioEnabled: true,
  audioVolume: 70,
})
function openSettings() {
  store.pause()
  form.level = store.level
  form.audioEnabled = store.audioEnabled
  form.audioVolume = Math.round(store.audioVolume * 100)
  settingsVisible.value = true
}
function cancelSettings() {
  settingsVisible.value = false
  store.resume()
}
function applySettings() {
  settingsVisible.value = false
  store.applySettings({
    level: form.level,
    audioEnabled: form.audioEnabled,
    audioVolume: form.audioVolume / 100,
  })
}
function onSettingsClosed() {
  if (store.paused && !store.gameOver) store.resume()
}
onMounted(() => {
  store.newGame()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  store.stop()
})
const boardRows = computed(() => store.renderBoard)
const nextGrid = computed(() => {
  const size = 4
  const grid = Array.from({ length: size }, () => Array(size).fill(0))
  const shape = store.nextShape
  if (!shape) return grid
  const h = shape.length
  const w = shape[0].length
  const offX = Math.floor((size - w) / 2)
  const offY = Math.floor((size - h) / 2)
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const val = shape[r][c]
      if (!val) continue
      const x = offX + c
      const y = offY + r
      if (y >= 0 && y < size && x >= 0 && x < size) {
        grid[y][x] = val
      }
    }
  }
  return grid
})
</script>
<template>
  <div class="play">
    <div class="board" :style="{gridTemplateColumns:`repeat(${store.cols},1fr)`,gridTemplateRows:`repeat(${store.rows},1fr)`}">
      <div v-for="(row,r) in boardRows" :key="r" style="display: contents">
        <div v-for="(cell,c) in row" :key="c" class="cell" :class="`cell-${cell}`"></div>
      </div>
      <div v-if="store.gameOver" class="overlay">
        <div style="margin-bottom:6px;">Game Over</div>
        <div style="font-size:14px;margin-bottom:12px;">
          分数：<strong>{{ store.score }}</strong>
          <template v-if="store.newRecord"> · <span style="color:#ffd84d;">新纪录！</span></template>
        </div>
        <div style="font-size:12px;color:#eee;margin-bottom:10px;">最高分：{{ store.highScore }}</div>
        <button class="btn" @click="store.newGame()">重新开始</button>
      </div>
      <div v-else-if="store.paused" class="overlay">
        <div style="margin-bottom:12px;">Paused</div>
        <button class="btn" @click="store.resume()">继续</button>
      </div>
    </div>
    <div class="side">
      <div class="panel title">TETRIS</div>
      <div class="panel"><div class="label">Score</div><div class="value">{{ store.score }}</div></div>
      <div class="panel"><div class="label">Level</div><div class="value">{{ store.level }}</div></div>
      <div class="panel"><div class="label">Lines</div><div class="value">{{ store.lines }}</div></div>
      <div class="panel column">
        <span>Next</span>
        <div class="preview" style="grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr);">
          <div v-for="(row,r) in nextGrid" :key="r" style="display: contents">
            <div v-for="(cell,c) in row" :key="c" class="cell preview-cell" :class="`cell-${cell}`"></div>
          </div>
        </div>
      </div>
      <button class="btn" :disabled="store.gameOver" @click="store.togglePause()">{{ store.paused ? '继续' : '暂停' }}</button>
      <button class="btn" @click="openSettings">设置</button>
      <button class="btn" @click="store.clearField()">清空场地</button>
      <button class="btn" @click="store.newGame()">重置</button>
    </div>
    <el-dialog v-model="settingsVisible" title="设置" :modal="false" width="380px" @closed="onSettingsClosed">
      <div style="display:flex;flex-direction:column;gap:16px;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>游戏等级</span>
            <strong>{{ form.level }}</strong>
          </div>
          <el-slider v-model="form.level" :min="0" :max="store.maxLevel" :step="1" show-stops />
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span>音效</span>
          <el-switch v-model="form.audioEnabled" />
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>音量</span>
            <strong>{{ form.audioVolume }}%</strong>
          </div>
          <el-slider v-model="form.audioVolume" :min="0" :max="100" :step="1" :disabled="!form.audioEnabled" />
        </div>
      </div>
      <template #footer>
        <el-button @click="cancelSettings">取消</el-button>
        <el-button type="primary" @click="applySettings">应用</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<style scoped>
.play {
  --cell: clamp(18px, 3.2vw, 30px);
  display: grid;
  grid-template-columns: auto 200px;
  gap: 16px;
  align-items: start;
}
.board {
  width: calc(var(--cell) * 10);
  height: calc(var(--cell) * 20);
  display: grid;
  background:
    linear-gradient(#ffffff05, #00000008),
    var(--color-background-soft);
  border: 1px solid var(--color-border);
  box-shadow: 0 6px 14px rgba(0,0,0,0.08);
  position: relative;
}
.cell {
  border: 1px solid var(--color-border);
  background: transparent;
}
.cell-1 { background: linear-gradient(135deg, #66ccff, #3ab0e0); }
.cell-2 { background: linear-gradient(135deg, #ffbb55, #ff9933); }
.cell-3 { background: linear-gradient(135deg, #ffaa00, #ff8800); }
.cell-4 { background: linear-gradient(135deg, #ffff66, #ffd84d); }
.cell-5 { background: linear-gradient(135deg, #66ff66, #3bd13b); }
.cell-6 { background: linear-gradient(135deg, #bb66ff, #9333ea); }
.cell-7 { background: linear-gradient(135deg, #ff6666, #ff3b3b); }
.side {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
  border-radius: 8px;
}
.panel.title {
  justify-content: center;
  font-weight: 700;
  letter-spacing: 0.12em;
}
.panel .label { color: var(--vt-c-text-light-2); }
.panel .value { font-weight: 700; }
.panel.column {
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.preview {
  width: 96px;
  height: 96px;
  display: grid;
  background-image:
    repeating-linear-gradient(#0000, #0000 23px, var(--color-border) 24px),
    repeating-linear-gradient(90deg, #0000, #0000 23px, var(--color-border) 24px);
  background-size: 24px 24px, 24px 24px;
  background-position: 0 0, 0 0;
  border-radius: 6px;
}
.preview-cell { border: none; }
.btn {
  padding: 6px 10px;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  cursor: pointer;
  border-radius: 8px;
  transition: background-color .2s, transform .02s;
}
.btn:hover {
  background: var(--color-background-soft);
}
.btn:active {
  transform: translateY(1px);
}
.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.4);
  color: #fff;
  font-weight: bold;
  font-size: 24px;
}
.overlay .btn {
  background: #ffffff;
  color: #000;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
}
</style>
