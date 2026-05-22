<template>
  <!-- HUD bar -->
  <div class="hud">
    <!-- P1 panel -->
    <div class="player-hud player-hud-p1">
      <span class="p-tag" style="color:var(--p1-color)">P1</span>
      <div class="hearts">
        <span v-for="i in maxLives" :key="i" class="heart" :class="{lost:i>p1.lives}"
          style="filter:drop-shadow(0 0 3px var(--p1-color))">♥</span>
      </div>
      <span class="p-score" style="color:var(--p1-color)">{{ pad(p1.score) }}</span>
      <span v-if="p1.finished" class="done-tag">✓</span>
    </div>

    <!-- Center -->
    <div style="display:flex;flex-direction:column;align-items:center;gap:1px">
      <div class="hud-center">LVL {{ level }} · {{ modeLabel }}</div>
      <div style="font-size:.44rem;letter-spacing:.14em;color:rgba(255,255,255,.26)">
        {{ difficulty.toUpperCase() }}
        <span v-if="p1.activePU" :style="{color:puColor(p1.activePU)}"> ⚡P1:{{ p1.activePU.toUpperCase() }}</span>
        <span v-if="gameMode!=='solo'&&p2.activePU" :style="{color:puColor(p2.activePU)}"> ⚡P2:{{ p2.activePU.toUpperCase() }}</span>
      </div>
    </div>

    <!-- Timer -->
    <div class="hud-stat">
      <span class="hud-label">TIME</span>
      <span class="hud-value hud-timer" :class="{danger:timeLeft<15}">{{ pad3(timeLeft) }}s</span>
    </div>

    <!-- P2 panel (multiplayer) -->
    <div v-if="gameMode!=='solo'" class="player-hud player-hud-p2">
      <span class="p-tag" style="color:var(--p2-color)">P2</span>
      <div class="hearts" v-if="gameMode==='coop'">
        <span v-for="i in maxLives" :key="i" class="heart" :class="{lost:i>p2.lives}"
          style="filter:drop-shadow(0 0 3px var(--p2-color))">♥</span>
      </div>
      <span class="p-score" style="color:var(--p2-color)">{{ pad(p2.score) }}</span>
      <span v-if="p2.finished" class="done-tag">✓</span>
    </div>
  </div>

  <!-- Timer bar -->
  <div class="timer-bar">
    <div class="timer-fill" :class="{warn:timerPct<40,danger:timerPct<20}" :style="{width:timerPct+'%'}"></div>
  </div>

  <!-- VS race bars -->
  <div v-if="gameMode==='vs'" class="race-bars">
    <div class="race-row">
      <span class="race-label" style="color:var(--p1-color)">P1 ▶</span>
      <div class="race-track"><div class="race-fill race-fill-p1" :style="{width:p1Progress+'%'}"></div></div>
      <span class="race-pct" style="color:var(--p1-color)">{{ Math.round(p1Progress) }}%</span>
    </div>
    <div class="race-row">
      <span class="race-label" style="color:var(--p2-color)">P2 ▶</span>
      <div class="race-track"><div class="race-fill race-fill-p2" :style="{width:p2Progress+'%'}"></div></div>
      <span class="race-pct" style="color:var(--p2-color)">{{ Math.round(p2Progress) }}%</span>
    </div>
  </div>
</template>

<script setup>
const props = defineProps(['p1','p2','level','modeLabel','gameMode','difficulty','maxLives','timeLeft','timerPct','p1Progress','p2Progress'])

function pad(n)  { return String(n).padStart(5, '0') }
function pad3(n) { return String(n).padStart(3, '0') }
function puColor(pu) {
  return pu === 'reveal' ? '#ffe600' : pu === 'speed' ? '#00f5ff' : '#bf00ff'
}
</script>

<style scoped>
.p-score { font-family:var(--font-hud); font-size:.7rem; font-weight:700; }
.done-tag { font-size:.48rem; color:var(--neon-green); letter-spacing:.1em; }
.hud-timer.danger { color:var(--neon-pink); text-shadow:0 0 8px var(--neon-pink); animation:pulseTimer .5s ease-in-out infinite; }
@keyframes pulseTimer { 0%,100%{opacity:1} 50%{opacity:.5} }
</style>
