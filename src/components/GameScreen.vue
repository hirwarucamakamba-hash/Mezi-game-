<template>
  <div class="game-screen">
    <GameHUD
      :p1="p1" :p2="p2"
      :level="level" :modeLabel="modeLabel" :gameMode="gameMode"
      :difficulty="difficulty" :maxLives="maxLives"
      :timeLeft="timeLeft" :timerPct="timerPct"
      :p1Progress="p1Progress" :p2Progress="p2Progress"
    />

    <!-- Maze canvas -->
    <div class="maze-wrap" ref="wrapRef">
      <canvas ref="canvasRef"></canvas>
      <canvas v-if="cfg.minimap" ref="minimapRef" id="minimap" width="80" height="80"></canvas>
    </div>

    <!-- Controls bar -->
    <div class="controls-bar">
      <!-- P1 powerups -->
      <PowerupTray :pu="p1.pu" key-hint="P1 · 1 2 3" @use="t=>$emit('usePU',1,t)" />

      <!-- P1 dpad -->
      <DPad :keys="k1" label="P1" @move="(dx,dy)=>$emit('move',1,dx,dy)" />

      <!-- Center buttons -->
      <div class="mid-btns">
        <button class="btn btn-pink"   style="font-size:.5rem;padding:.28rem .5rem" @click="$emit('pause')">⏸ PAUSE</button>
        <button class="btn btn-yellow" style="font-size:.5rem;padding:.28rem .5rem" @click="$emit('quit')">✕ QUIT</button>
      </div>

      <!-- P2 dpad (multiplayer) -->
      <DPad v-if="gameMode!=='solo'" :keys="k2" label="P2" :isP2="true" @move="(dx,dy)=>$emit('move',2,dx,dy)" />

      <!-- P2 powerups -->
      <PowerupTray v-if="gameMode!=='solo'" :pu="p2.pu" key-hint="P2 · 7 8 9"
        @use="t=>$emit('usePU',2,t)"
        style="--pu-color:var(--neon-orange)" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import GameHUD      from './GameHUD.vue'
import DPad         from './DPad.vue'
import PowerupTray  from './PowerupTray.vue'
import { useRenderer } from '../composables/useRenderer.js'

const props = defineProps([
  'p1','p2','k1','k2',
  'level','modeLabel','gameMode','difficulty','maxLives',
  'timeLeft','timerPct','p1Progress','p2Progress',
  'enemies','mazeState','cfg','cellSize',
  'enemyFrozen',
])
const emit = defineEmits(['move','usePU','pause','quit','ready'])

const canvasRef  = ref(null)
const minimapRef = ref(null)
const wrapRef    = ref(null)

const renderer = useRenderer(props.mazeState, props.cfg)

// expose draw fn to parent
defineExpose({
  redraw() {
    renderer.draw({
      canvas:        canvasRef.value,
      minimapCanvas: props.cfg.minimap ? minimapRef.value : null,
      p1: props.p1, p2: props.p2,
      enemies:   props.enemies,
      gameMode:  props.gameMode,
      difficulty: props.difficulty,
      cellSize:  props.cellSize,
      fog:       props.difficulty === 'hard',
      enemyFrozenRef: props.enemyFrozen,
    })
  },
  getWrap() { return wrapRef.value },
})

onMounted(() => emit('ready'))
</script>

<style scoped>
.game-screen {
  width: 100%; height: 100vh;
  display: flex; flex-direction: column;
  position: relative; z-index: 1;
}
.mid-btns {
  display: flex; flex-direction: column;
  gap: .28rem; align-items: center;
}
</style>
