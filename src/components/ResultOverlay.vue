<template>
  <div class="overlay">
    <div class="panel overlay-box">
      <div class="result-title" :class="titleClass">{{ title }}</div>
      <div class="result-sub">{{ subtitle }}</div>

      <div class="result-stats">
        <div class="stat-box">
          <div class="stat-label">P1 SCORE</div>
          <div class="stat-val" style="color:var(--p1-color)">{{ p1.score }}</div>
        </div>
        <div v-if="gameMode!=='solo'" class="stat-box">
          <div class="stat-label">P2 SCORE</div>
          <div class="stat-val" style="color:var(--p2-color)">{{ p2.score }}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">LEVEL</div>
          <div class="stat-val">{{ level }}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">{{ isWin ? 'TIME LEFT' : 'DIFFICULTY' }}</div>
          <div class="stat-val" :style="isWin?{}:{color:diffColor}">
            {{ isWin ? timeLeft+'s' : difficulty.toUpperCase() }}
          </div>
        </div>
        <div v-if="isWin&&gameMode==='solo'" class="stat-box">
          <div class="stat-label">MOVES</div>
          <div class="stat-val">{{ moves }}</div>
        </div>
        <div v-if="!isWin" class="stat-box">
          <div class="stat-label">REASON</div>
          <div class="stat-val" style="color:var(--neon-pink);font-size:.65rem">{{ loseReason }}</div>
        </div>
      </div>

      <div class="btn-row">
        <button v-if="isWin&&level<maxLevels" class="btn btn-green" @click="$emit('next')">▶ NEXT LVL</button>
        <button class="btn btn-cyan"   @click="$emit('retry')">↺ {{ isWin?'PLAY AGAIN':'RETRY' }}</button>
        <button class="btn btn-yellow" @click="$emit('menu')">◈ MENU</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps(['title','subtitle','titleClass','p1','p2','gameMode','level','timeLeft','difficulty','loseReason','moves','maxLevels','isWin'])
defineEmits(['next','retry','menu'])

const diffColor = computed(() =>
  props.difficulty === 'easy' ? 'var(--neon-green)' : props.difficulty === 'medium' ? 'var(--neon-yellow)' : 'var(--neon-pink)'
)
</script>

<style scoped>
.result-sub { font-size: .58rem; letter-spacing: .22em; opacity: .52; margin-top: .22rem; }
</style>
