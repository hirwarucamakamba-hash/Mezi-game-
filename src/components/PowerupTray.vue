<template>
  <div class="pu-tray">
    <div class="pu-chip pu-reveal" :class="{empty:pu.reveal<=0}" @click="$emit('use','reveal')">
      ◈ ×{{ pu.reveal }}
    </div>
    <div class="pu-chip pu-speed" :class="{empty:pu.speed<=0}"  @click="$emit('use','speed')">
      ⚡ ×{{ pu.speed }}
    </div>
    <div class="pu-chip pu-freeze" :class="{empty:pu.freeze<=0}" @click="$emit('use','freeze')">
      ❄ ×{{ pu.freeze }}
    </div>
    <div class="pu-key">{{ keyHint }}</div>
  </div>
</template>

<script setup>
defineProps({
  pu:      { type: Object, required: true },
  keyHint: { type: String, default: 'P1 · 1 2 3' },
})
defineEmits(['use'])
</script>
