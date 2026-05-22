<template>
  <div class="screen">
    <div style="max-width:480px;width:92%">
      <div class="panel">
        <div class="panel-title">◈ HIGH SCORES</div>

        <table class="lb-table">
          <thead>
            <tr>
              <th>#</th><th>MODE</th><th>DIFF</th><th>SCORE</th><th>TIME</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(e,i) in leaderboard" :key="i">
              <td class="lb-rank">{{ i + 1 }}</td>
              <td :style="{color: modeColor(e.mode)}">{{ e.mode.toUpperCase() }}</td>
              <td :style="{color: diffColor(e.diff)}">{{ e.diff.toUpperCase() }}</td>
              <td class="lb-score">{{ e.score }}</td>
              <td style="color:rgba(255,255,255,.36)">{{ e.time }}s</td>
            </tr>
            <tr v-if="!leaderboard.length">
              <td colspan="5" class="empty-row">NO RECORDS YET — BE FIRST!</td>
            </tr>
          </tbody>
        </table>

        <div class="btn-row">
          <button class="btn btn-cyan"  @click="$emit('back')">← BACK</button>
          <button class="btn btn-pink"  @click="$emit('clear')">✕ CLEAR</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps(['leaderboard'])
defineEmits(['back', 'clear'])

function modeColor(m) {
  return m === 'vs' ? 'var(--neon-orange)' : m === 'coop' ? 'var(--neon-green)' : 'var(--neon-cyan)'
}
function diffColor(d) {
  return d === 'easy' ? 'var(--neon-green)' : d === 'medium' ? 'var(--neon-yellow)' : 'var(--neon-pink)'
}
</script>

<style scoped>
.panel-title {
  font-family: var(--font-hud); font-size: .85rem;
  letter-spacing: .2em; color: var(--neon-yellow);
  text-shadow: 0 0 10px var(--neon-yellow); margin-bottom: .7rem;
}
.empty-row {
  color: rgba(255,255,255,.26); text-align: center;
  padding: 1.4rem; font-style: italic;
}
</style>
