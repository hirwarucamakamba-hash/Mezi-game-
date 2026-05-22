<template>
  <div class="screen">
    <div class="menu-wrap">
      <!-- Title -->
      <div style="text-align:center">
        <div class="neon-title flicker">MAZE ESCAPE</div>
        <div class="neon-sub">NEON RUNNER v3.0</div>
      </div>

      <!-- Main panel -->
      <div class="panel" style="width:100%;padding:1.4rem 1.6rem">

        <!-- Game mode -->
        <div class="section-label">SELECT MODE</div>
        <div class="mode-grid">
          <div class="mode-card mode-solo" :class="{active:gameMode==='solo'}" @click="$emit('update:gameMode','solo')">
            <span class="mode-icon">◈</span>
            <div class="mode-name">SOLO</div>
            <div class="mode-desc">Classic single player</div>
          </div>
          <div class="mode-card mode-coop" :class="{active:gameMode==='coop'}" @click="$emit('update:gameMode','coop')">
            <span class="mode-icon">⬡⬡</span>
            <div class="mode-name">CO-OP</div>
            <div class="mode-desc">2P — both reach exit together</div>
          </div>
          <div class="mode-card mode-vs" :class="{active:gameMode==='vs'}" @click="$emit('update:gameMode','vs')">
            <span class="mode-icon">⚔</span>
            <div class="mode-name">VS RACE</div>
            <div class="mode-desc">2P — first to exit wins!</div>
          </div>
        </div>

        <!-- Difficulty -->
        <div class="section-label" style="margin-top:.7rem">DIFFICULTY</div>
        <div class="diff-grid">
          <div class="diff-card diff-easy" :class="{active:difficulty==='easy'}" @click="$emit('update:difficulty','easy')">
            <span class="diff-icon">◈</span>
            <div class="diff-name">EASY</div>
            <div class="diff-desc">11×11 · 120s<br>No enemies · 5 lives</div>
          </div>
          <div class="diff-card diff-medium" :class="{active:difficulty==='medium'}" @click="$emit('update:difficulty','medium')">
            <span class="diff-icon">◉</span>
            <div class="diff-name">MEDIUM</div>
            <div class="diff-desc">15×15 · 90s<br>1 enemy · 3 lives</div>
          </div>
          <div class="diff-card diff-hard" :class="{active:difficulty==='hard'}" @click="$emit('update:difficulty','hard')">
            <span class="diff-icon">◆</span>
            <div class="diff-name">HARD</div>
            <div class="diff-desc">21×21 · 60s<br>3 enemies + fog · 2 lives</div>
          </div>
        </div>

        <div class="btn-row" style="margin-top:.85rem">
          <button class="btn btn-cyan"   @click="$emit('start')">▶ START</button>
          <button class="btn btn-purple" @click="$emit('goto','leaderboard')">◈ SCORES</button>
          <button class="btn btn-yellow" @click="$emit('goto','settings')">⚙ CONFIG</button>
        </div>
      </div>

      <!-- Key guide -->
      <div class="key-guide" v-if="gameMode==='solo'">
        <div class="key-item"><span class="key-badge">WASD / ↑↓←→</span> Move</div>
        <div class="key-item"><span class="key-badge">1 2 3</span> Power-ups</div>
        <div class="key-item"><span class="key-badge">P</span> Pause</div>
        <div class="key-item"><span class="key-badge">ESC</span> Quit to menu</div>
      </div>
      <div class="key-guide" v-else>
        <div class="key-item"><span class="key-badge" :style="{color:'var(--p1-color)'}">P1: WASD</span> Cyan player</div>
        <div class="key-item"><span class="key-badge" :style="{color:'var(--p2-color)'}">P2: ↑↓←→</span> Orange player</div>
        <div class="key-item"><span class="key-badge">1 2 3</span> P1 power-ups</div>
        <div class="key-item"><span class="key-badge">7 8 9</span> P2 power-ups</div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps(['gameMode', 'difficulty'])
defineEmits(['update:gameMode', 'update:difficulty', 'start', 'goto'])
</script>

<style scoped>
.section-label {
  font-size: .52rem; letter-spacing: .28em;
  color: rgba(255,255,255,.26);
  text-align: center; margin-bottom: .42rem;
}
</style>
