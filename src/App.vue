<template>
  <div id="app-root">
    <div class="grid-bg"></div>

    <MenuScreen
      v-if="screen==='menu'"
      v-model:gameMode="gameMode"
      v-model:difficulty="difficulty"
      @start="startGame"
      @goto="s=>screen=s"
    />

    <SettingsScreen
      v-if="screen==='settings'"
      v-model:cfg="cfg"
      @back="screen='menu'"
    />

    <LeaderboardScreen
      v-if="screen==='leaderboard'"
      :leaderboard="leaderboard"
      @back="screen='menu'"
      @clear="clearLB"
    />

    <GameScreen
      v-if="screen==='game'"
      ref="gameScreenRef"
      :p1="p1" :p2="p2" :k1="k1" :k2="k2"
      :level="level" :modeLabel="modeLabel" :gameMode="gameMode"
      :difficulty="difficulty" :maxLives="maxLives"
      :timeLeft="timeLeft" :timerPct="timerPct"
      :p1Progress="p1Progress" :p2Progress="p2Progress"
      :enemies="enemies" :mazeState="maze.state" :cfg="cfg"
      :cellSize="cellSize"
      @move="handleMove"
      @usePU="usePowerup"
      @pause="pauseGame"
      @quit="quitToMenu"
      @ready="onGameReady"
    />

    <!-- PAUSE -->
    <div class="overlay" v-if="paused && screen==='game'">
      <div class="panel overlay-box">
        <div class="pause-title">⏸ PAUSED</div>
        <div style="font-size:.62rem;color:rgba(255,255,255,.42);margin-bottom:1rem">Take a breather, runner.</div>
        <div class="btn-row">
          <button class="btn btn-cyan"   @click="resumeGame">▶ RESUME</button>
          <button class="btn btn-yellow" @click="screen='settings'">⚙ CONFIG</button>
          <button class="btn btn-pink"   @click="quitToMenu">✕ QUIT</button>
        </div>
      </div>
    </div>

    <!-- WIN -->
    <ResultOverlay
      v-if="screen==='win'"
      :isWin="true"
      :title="winTitle" :subtitle="winSub" :titleClass="winClass"
      :p1="p1" :p2="p2" :gameMode="gameMode"
      :level="level" :timeLeft="timeLeft" :difficulty="difficulty"
      :loseReason="loseReason" :moves="moveCount" :maxLevels="maxLevels"
      @next="nextLevel"
      @retry="startGame"
      @menu="quitToMenu"
    />

    <!-- LOSE -->
    <ResultOverlay
      v-if="screen==='lose'"
      :isWin="false"
      title="TRAPPED!" :subtitle="loseReason" titleClass="lose"
      :p1="p1" :p2="p2" :gameMode="gameMode"
      :level="level" :timeLeft="timeLeft" :difficulty="difficulty"
      :loseReason="loseReason" :moves="moveCount" :maxLevels="maxLevels"
      @retry="startGame"
      @menu="quitToMenu"
    />

    <!-- COUNTDOWN -->
    <div class="countdown-overlay" v-if="countdown>0">
      <div class="countdown-num" :key="countdown">{{ countdown }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import MenuScreen        from './components/MenuScreen.vue'
import SettingsScreen    from './components/SettingsScreen.vue'
import LeaderboardScreen from './components/LeaderboardScreen.vue'
import GameScreen        from './components/GameScreen.vue'
import ResultOverlay     from './components/ResultOverlay.vue'
import { useGame }       from './composables/useGame.js'

const game = useGame()
const {
  screen, gameMode, difficulty, paused, level, timeLeft, loseReason, countdown,
  winTitle, winSub, winClass, p1, p2, enemies, maze,
  leaderboard, maxLives, timerPct, modeLabel, p1Progress, p2Progress,
  maxLevels, pauseGame, resumeGame, quitToMenu, usePowerup,
} = game

const gameScreenRef = ref(null)
const cellSize      = ref(32)
const moveCount     = ref(0)

const cfg = ref({ minimap: true, wallStyle: 'neon', p1Color: '#00f5ff', sound: true })
const k1  = reactive({ up:false, down:false, left:false, right:false })
const k2  = reactive({ up:false, down:false, left:false, right:false })

function recalcCS() {
  const wrap = gameScreenRef.value?.getWrap()
  if (!wrap) return
  cellSize.value = Math.floor(Math.min(
    (wrap.clientWidth  - 16) / maze.state.cols,
    (wrap.clientHeight - 16) / maze.state.rows
  ))
}

let drawLoop = null
function startDrawLoop() {
  clearInterval(drawLoop)
  drawLoop = setInterval(() => {
    if (screen.value !== 'game') return
    gameScreenRef.value?.redraw()
  }, 50)
}

function startGame() {
  moveCount.value = 0
  game.startGame({ onReady() { nextTick(() => { recalcCS(); startDrawLoop() }) } })
}

function nextLevel() {
  game.nextLevel({ onReady() { nextTick(() => recalcCS()) } })
}

function onGameReady() { recalcCS(); gameScreenRef.value?.redraw() }

function handleMove(pNum, dx, dy) {
  flashKey(pNum === 1 ? k1 : k2, dx, dy)
  const moved = game.movePlayer(pNum, dx, dy)
  if (moved) { if (pNum === 1) moveCount.value++; gameScreenRef.value?.redraw() }
}

function flashKey(keys, dx, dy) {
  const f = dx===-1?'left':dx===1?'right':dy===-1?'up':'down'
  keys[f] = true; setTimeout(() => keys[f] = false, 110)
}

function clearLB() { leaderboard.value = []; localStorage.removeItem('mze_v3_lb') }

function onKey(e) {
  if (screen.value !== 'game') return
  const p1m = { 'w':[0,-1],'s':[0,1],'a':[-1,0],'d':[1,0] }
  const p2m = { 'ArrowUp':[0,-1],'ArrowDown':[0,1],'ArrowLeft':[-1,0],'ArrowRight':[1,0] }
  if (p1m[e.key]) { e.preventDefault(); handleMove(1,...p1m[e.key]); return }
  if (p2m[e.key]) { e.preventDefault(); handleMove(2,...p2m[e.key]); return }
  if (e.key==='1') usePowerup(1,'reveal')
  if (e.key==='2') usePowerup(1,'speed')
  if (e.key==='3') usePowerup(1,'freeze')
  if (e.key==='7') usePowerup(2,'reveal')
  if (e.key==='8') usePowerup(2,'speed')
  if (e.key==='9') usePowerup(2,'freeze')
  if (e.key==='p'||e.key==='P') paused.value ? resumeGame() : pauseGame()
  if (e.key==='Escape') quitToMenu()
}

function onResize() { if (screen.value==='game') { recalcCS(); gameScreenRef.value?.redraw() } }

onMounted(() => { window.addEventListener('keydown', onKey); window.addEventListener('resize', onResize) })
onUnmounted(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); clearInterval(drawLoop) })
</script>

<style scoped>
#app-root {
  width:100%; height:100vh;
  display:flex; flex-direction:column;
  align-items:center; justify-content:center;
  position:relative; overflow:hidden;
}
.pause-title {
  font-family:var(--font-hud); font-size:1.4rem; font-weight:900;
  color:var(--neon-yellow); text-shadow:0 0 16px var(--neon-yellow); margin-bottom:.4rem;
}
.overlay-box { text-align:center; padding:1.7rem 2.2rem; max-width:440px; width:92%; }
</style>
