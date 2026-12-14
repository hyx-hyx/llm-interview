<script setup>
import { computed, ref } from 'vue'

const d = ref(4096)
const r = ref(16)

const fullParams = computed(() => d.value * d.value)
const loraParams = computed(() => 2 * d.value * r.value)
const ratio = computed(() => (loraParams.value / fullParams.value) * 100)

function fmt(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B'
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M'
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K'
  return n.toFixed(0)
}

const barFull = computed(() => 100)
const barLora = computed(() => Math.max(0.6, ratio.value))

const modes = [
  { name: '全参微调', mem: '权重 + 梯度 + 优化器状态 ≈ 16×参数量', note: '7B 模型约 112GB，需要多卡' },
  { name: 'LoRA', mem: '只训练低秩旁路 ≈ 0.1%~1% 参数', note: '7B 单卡 24G 可行（批大小受限）' },
  { name: 'QLoRA', mem: '基座 4bit + LoRA 旁路', note: '7B 单卡 16G 甚至 12G 可行' }
]
</script>

<template>
  <div class="lora-demo">
    <div class="lora-controls">
      <label>
        <span>模型维度 d <b>{{ d }}</b></span>
        <input v-model.number="d" type="range" min="1024" max="8192" step="1024" />
      </label>
      <label>
        <span>LoRA 秩 r <b>{{ r }}</b></span>
        <input v-model.number="r" type="range" min="4" max="64" step="4" />
      </label>
    </div>

    <div class="lora-matrix-area">
      <div class="lora-matrix-col">
        <div class="lora-matrix-label">全参：W (d × d)</div>
        <div class="lora-big-matrix">
          <span class="lora-big-size">{{ d }} × {{ d }}</span>
        </div>
        <div class="lora-param">{{ fmt(fullParams) }} 参数</div>
      </div>
      <div class="lora-matrix-col">
        <div class="lora-matrix-label">LoRA：B (d × r) @ A (r × d)</div>
        <div class="lora-small-matrices">
          <div class="lora-slim tall" :style="{ width: Math.max(8, 88 * (r / d)) + 'px' }"></div>
          <span class="lora-at">×</span>
          <div class="lora-slim wide" :style="{ height: Math.max(8, 88 * (r / d)) + 'px' }"></div>
        </div>
        <div class="lora-param highlight">{{ fmt(loraParams) }} 参数</div>
      </div>
    </div>

    <div class="lora-compare">
      <div class="lora-compare-row">
        <span class="lora-compare-label">全参</span>
        <div class="lora-bar-bg"><div class="lora-bar full" :style="{ width: barFull + '%' }"></div></div>
      </div>
      <div class="lora-compare-row">
        <span class="lora-compare-label">LoRA</span>
        <div class="lora-bar-bg">
          <div class="lora-bar lora" :style="{ width: barLora + '%' }"></div>
          <span class="lora-ratio">可训练参数占比 {{ ratio < 0.01 ? '<0.01' : ratio.toFixed(2) }}%</span>
        </div>
      </div>
    </div>

    <div class="lora-modes">
      <div v-for="m in modes" :key="m.name" class="lora-mode-card">
        <div class="lora-mode-name">{{ m.name }}</div>
        <div class="lora-mode-mem">{{ m.mem }}</div>
        <div class="lora-mode-note">{{ m.note }}</div>
      </div>
    </div>

    <p class="lora-hint">
      注意看公式：可训练参数占比 = 2r / d。r 相对 d 越小，省得越多——这就是为什么 LoRA 敢在 7B 模型上只训几十 MB 的旁路。
    </p>
  </div>
</template>

<style scoped>
.lora-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.lora-controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 18px;
}

.lora-controls label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.lora-controls b {
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
}

.lora-controls input[type='range'] {
  accent-color: var(--vp-c-brand-1);
}

.lora-matrix-area {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.lora-matrix-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.lora-matrix-label {
  font-size: 10.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.lora-big-matrix {
  width: 88px;
  height: 88px;
  border-radius: 6px;
  background:
    repeating-linear-gradient(0deg, rgba(108, 140, 255, 0.25) 0 1px, transparent 1px 4px),
    repeating-linear-gradient(90deg, rgba(108, 140, 255, 0.25) 0 1px, transparent 1px 4px),
    rgba(108, 140, 255, 0.08);
  border: 1px solid rgba(108, 140, 255, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.lora-big-size {
  font-size: 10px;
  font-family: var(--vp-font-family-mono);
  color: #6c8cff;
  background: var(--vp-c-bg);
  padding: 2px 6px;
  border-radius: 4px;
}

.lora-small-matrices {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 88px;
}

.lora-slim {
  border-radius: 4px;
  background: linear-gradient(180deg, rgba(52, 228, 176, 0.35), rgba(52, 228, 176, 0.12));
  border: 1px solid rgba(52, 228, 176, 0.5);
  transition: all 0.2s;
}

.lora-slim.tall {
  height: 88px;
}

.lora-slim.wide {
  width: 88px;
}

.lora-at {
  font-size: 12px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}

.lora-param {
  font-size: 12px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
}

.lora-param.highlight {
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.lora-compare {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  margin-bottom: 16px;
}

.lora-compare-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lora-compare-label {
  width: 40px;
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
  flex-shrink: 0;
}

.lora-bar-bg {
  flex: 1;
  height: 14px;
  background: rgba(148, 163, 184, 0.1);
  border-radius: 5px;
  overflow: hidden;
  position: relative;
}

.lora-bar {
  height: 100%;
  border-radius: 5px;
  transition: width 0.25s ease;
}

.lora-bar.full {
  background: linear-gradient(90deg, rgba(108, 140, 255, 0.7), rgba(108, 140, 255, 0.4));
}

.lora-bar.lora {
  background: linear-gradient(90deg, #34e4b0, #6c8cff);
}

.lora-ratio {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 10px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  padding: 1px 6px;
  border-radius: 4px;
}

.lora-modes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}

.lora-mode-card {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 10px 12px;
  background: var(--vp-c-bg);
}

.lora-mode-name {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--vp-c-brand-1);
  margin-bottom: 4px;
}

.lora-mode-mem {
  font-size: 11px;
  color: var(--vp-c-text-2);
  line-height: 1.55;
  margin-bottom: 4px;
}

.lora-mode-note {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
  line-height: 1.55;
}

.lora-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 640px) {
  .lora-matrix-area,
  .lora-modes {
    grid-template-columns: 1fr;
  }
}
</style>
