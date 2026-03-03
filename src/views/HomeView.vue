<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
const router = useRouter()
const store = useGameStore()
store.loadHighScore()
function start() {
  router.push('/play')
}
</script>
<template>
  <div class="home-wrap">
    <div class="hero panel">
      <h1 class="title">TETRIS</h1>
      <p class="subtitle">经典俄罗斯方块 · 轻松上手</p>
      <div class="actions">
        <el-button type="primary" size="large" @click="start">开始游戏</el-button>
      </div>
      <div class="record">最高分：<strong>{{ store.highScore }}</strong></div>
      <div class="hints">
        <span><span class="kbd">←</span><span class="desc">左移</span></span>
        <span><span class="kbd">→</span><span class="desc">右移</span></span>
        <span><span class="kbd">↑</span><span class="desc">旋转</span></span>
        <span><span class="kbd">Z</span><span class="desc">逆时针</span></span>
        <span><span class="kbd">空格</span><span class="desc">硬降</span></span>
      </div>
    </div>
  </div>
  </template>
<style scoped>
.home-wrap {
  min-height: 70vh;
  display: grid;
  place-items: center;
  padding: 32px 16px;
}
.panel {
  width: min(720px, 92vw);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 32px 28px;
  background:
    radial-gradient(1200px 400px at 20% 0%, rgba(0, 153, 255, 0.06), transparent),
    radial-gradient(1200px 400px at 80% 100%, rgba(255, 153, 0, 0.06), transparent),
    var(--color-background);
  box-shadow: 0 12px 28px rgba(0,0,0,0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}
.title {
  font-size: clamp(42px, 9vw, 72px);
  letter-spacing: 0.14em;
  font-weight: 900;
  background: linear-gradient(90deg, #60a5fa, #34d399 50%, #f59e0b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.subtitle {
  opacity: 0.8;
  margin-top: -4px;
}
.actions {
  margin-top: 6px;
}
.record {
  margin-top: 6px;
  font-size: 14px;
}
.hints {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-top: 8px;
  opacity: 0.9;
}
.kbd {
  display: inline-block;
  padding: 2px 6px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-background-soft);
  font-size: 12px;
  margin-right: 6px;
}
.desc {
  font-size: 12px;
  color: var(--vt-c-text-light-2);
}
</style>
