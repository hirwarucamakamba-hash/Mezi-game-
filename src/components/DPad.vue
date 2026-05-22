<template>
  <div class="dpad" :class="isP2?'dpad-p2':''">
    <div></div>
    <div class="dpad-btn" :class="{pressed:keys.up}"
      @click="$emit('move',0,-1)" @touchstart.prevent="$emit('move',0,-1)">▲</div>
    <div></div>
    <div class="dpad-btn" :class="{pressed:keys.left}"
      @click="$emit('move',-1,0)" @touchstart.prevent="$emit('move',-1,0)">◀</div>
    <div class="dpad-btn dpad-center">{{ label }}</div>
    <div class="dpad-btn" :class="{pressed:keys.right}"
      @click="$emit('move',1,0)" @touchstart.prevent="$emit('move',1,0)">▶</div>
    <div></div>
    <div class="dpad-btn" :class="{pressed:keys.down}"
      @click="$emit('move',0,1)" @touchstart.prevent="$emit('move',0,1)">▼</div>
    <div></div>
  </div>
</template>

<script setup>
defineProps({
  keys:  { type: Object, default: () => ({}) },
  label: { type: String, default: 'P1' },
  isP2:  { type: Boolean, default: false },
})
defineEmits(['move'])
</script>
