<script setup>
import { computed, ref } from 'vue'

const words = ['小猫', '坐', '在', '垫子', '上', '因为', '它', '很', '暖和']

const attn = {
  小猫: { 小猫: 0.3, 坐: 0.35, 垫子: 0.2, 上: 0.05, 暖和: 0.05, 在: 0.03, 因为: 0.02 },
  坐: { 小猫: 0.48, 在: 0.2, 垫子: 0.15, 上: 0.1, 暖和: 0.04, 它: 0.03 },
  在: { 坐: 0.3, 小猫: 0.25, 垫子: 0.3, 上: 0.1, 暖和: 0.05 },
  垫子: { 上: 0.35, 小猫: 0.2, 坐: 0.15, 暖和: 0.15, 在: 0.1, 它: 0.05 },
  上: { 垫子: 0.4, 坐: 0.25, 小猫: 0.15, 暖和: 0.1, 在: 0.05, 因为: 0.05 },
  因为: { 暖和: 0.35, 它: 0.25, 小猫: 0.15, 垫子: 0.15, 很: 0.05, 上: 0.05 },
  它: { 小猫: 0.62, 垫子: 0.18, 暖和: 0.1, 上: 0.05, 坐: 0.03, 因为: 0.02 },
  很: { 暖和: 0.55, 垫子: 0.15, 小猫: 0.1, 因为: 0.1, 它: 0.1 },
  暖和: { 垫子: 0.4, 上: 0.2, 小猫: 0.15, 很: 0.15, 它: 0.1 }
}

const current = ref('它')

const weights = computed(() => attn[current.value] || {})

function weightOf(w) {
  if (w === current.value) return null
  return weights.value[w] ?? 0
}

function wordStyle(w) {
  if (w === current.value) {
    return {
      borderColor: '#ffb454',
      background: 'rgba(255, 180, 84, 0.14)',
      color: '#ffcf8a'
    }
  }
  const v = weightOf(w) || 0
  return {
    background: `rgba(52, 228, 176, ${(v * 1.15).toFixed(3)})`,
    borderColor: `rgba(52, 228, 176, ${(0.15 + v * 1.2).toFixed(3)})`
  }
}
</script>

<template>
  <div class="attn-demo">
    <div class="attn-hint">
      点击任意词作为 <b>Query</b>，看它把注意力分配给谁——颜色越亮，权重越高
    </div>

    <div class="attn-sentence">
      <button
        v-for="w in words"
        :key="w"
        class="attn-word"
        :class="{ query: w === current }"
        :style="wordStyle(w)"
        @click="current = w"
      >
        <span class="attn-text">{{ w }}</span>
        <span v-if="w !== current" class="attn-num">{{ (weightOf(w) || 0).toFixed(2) }}</span>
        <span v-else class="attn-q">Q</span>
      </button>
    </div>

    <div class="attn-readout">
      <span class="attn-q-label">Query = {{ current }}</span>
      <span class="attn-arrow">→</span>
      <span class="attn-focus">注意力最高：{{ Object.entries(weights).sort((a, b) => b[1] - a[1])[0][0] }}（{{ Object.entries(weights).sort((a, b) => b[1] - a[1])[0][1].toFixed(2) }}）</span>
    </div>

    <p class="attn-caption">
      点「它」试试：它把 62% 的注意力给了「小猫」——指代消解就是靠这种权重学出来的。
      点「很」则主要看向「暖和」。每个词都在按自己的 Query 决定「该看谁」。
    </p>
  </div>
</template>

<style scoped>
.attn-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 22px 20px 18px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.attn-hint {
  font-size: 13px;
  color: var(--vp-c-text-2);
  margin-bottom: 16px;
}

.attn-hint b {
  color: var(--vp-c-brand-1);
}

.attn-sentence {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 18px 14px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.attn-word {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  border: 1px solid transparent;
  border-radius: 9px;
  padding: 8px 12px 6px;
  cursor: pointer;
  transition: all 0.25s ease;
  font-size: 15px;
  color: var(--vp-c-text-1);
  font-family: inherit;
}

.attn-word:hover {
  transform: translateY(-2px);
}

.attn-word.query {
  border-width: 1.5px;
  transform: translateY(-3px);
  box-shadow: 0 6px 18px rgba(255, 180, 84, 0.18);
}

.attn-text {
  font-weight: 600;
}

.attn-num {
  font-size: 10px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  line-height: 1;
}

.attn-q {
  font-size: 10px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: #ffb454;
  line-height: 1;
}

.attn-readout {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
  font-size: 13px;
}

.attn-q-label {
  font-family: var(--vp-font-family-mono);
  color: #ffb454;
  background: rgba(255, 180, 84, 0.1);
  border: 1px solid rgba(255, 180, 84, 0.3);
  border-radius: 6px;
  padding: 3px 8px;
}

.attn-arrow {
  color: var(--vp-c-text-3);
}

.attn-focus {
  color: var(--vp-c-text-2);
}

.attn-caption {
  margin: 14px 0 0;
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--vp-c-text-3);
}
</style>
