<template>
  <div class="screen">
    <div style="max-width:400px;width:90%">
      <div class="panel">
        <div class="panel-title">⚙ CONFIGURATION</div>

        <div class="settings-row">
          <span class="settings-label">Show Minimap</span>
          <label class="toggle">
            <input type="checkbox" :checked="cfg.minimap" @change="set('minimap',$event.target.checked)">
            <span class="toggle-slider"></span>
          </label>
        </div>

        <div class="settings-row">
          <span class="settings-label">Wall Style</span>
          <select :value="cfg.wallStyle" @change="set('wallStyle',$event.target.value)" class="sel">
            <option value="solid">SOLID</option>
            <option value="neon">NEON GLOW</option>
          </select>
        </div>

        <div class="settings-row">
          <span class="settings-label">P1 Color</span>
          <div class="color-row">
            <div v-for="c in colors" :key="c" class="color-dot"
              :style="{background:c, border:cfg.p1Color===c?'2px solid #fff':'2px solid transparent', boxShadow:cfg.p1Color===c?'0 0 7px '+c:'none'}"
              @click="set('p1Color',c)">
            </div>
          </div>
        </div>

        <div class="settings-row" style="border:none">
          <span class="settings-label">Sound FX</span>
          <label class="toggle">
            <input type="checkbox" :checked="cfg.sound" @change="set('sound',$event.target.checked)">
            <span class="toggle-slider"></span>
          </label>
        </div>

        <div class="btn-row" style="margin-top:1.1rem">
          <button class="btn btn-cyan" @click="$emit('back')">← BACK</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps(['cfg'])
const emit  = defineEmits(['update:cfg', 'back'])

const colors = ['#00f5ff', '#39ff14', '#bf00ff', '#ffe600', '#ff006e']

function set(key, val) {
  emit('update:cfg', { ...props.cfg, [key]: val })
}
</script>

<style scoped>
.panel-title {
  font-family: var(--font-hud); font-size: .85rem;
  letter-spacing: .2em; color: var(--neon-cyan);
  text-shadow: 0 0 10px var(--neon-cyan); margin-bottom: 1rem;
}
.sel {
  background: #0a0a1a; border: 1px solid rgba(0,245,255,.3);
  color: var(--neon-cyan); padding: .28rem .5rem;
  font-family: var(--font-mono); font-size: .68rem; border-radius: 2px;
}
.color-row { display: flex; gap: .38rem; }
.color-dot { width: 20px; height: 20px; border-radius: 50%; cursor: pointer; transition: all .15s; }
</style>
