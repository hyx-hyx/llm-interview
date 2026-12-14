<script setup>
import { computed, ref } from 'vue'

const mode = ref('budget')
const budget = ref(4)
const votes = ref(4)

const points = computed(() => {
  const pts = []
  const steps = 40
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    let acc, x
    if (mode.value === 'budget') {
      const b = t * 32
      acc = 60 + 20 * (1 - Math.exp(-b / 6)) + 3 * t
      x = t
    } else {
      const n = 1 + t * 15
      acc = 65 + 17 * (1 - Math.exp(-(n - 1) / 2.5))
      x = t
    }
    pts.push({ x, acc: Math.min(92, acc) })
  }
  return pts
})

const W = 460
const H = 170
const PAD = 36

const polyline = computed(() =>
  points.value
    .map((p) => {
      const px = PAD + p.x * (W - PAD * 2)
      const py = H - PAD - ((p.acc - 55) / (92 - 55)) * (H - PAD * 2)
      return px.toFixed(1) + ',' + py.toFixed(1)
    })
    .join(' ')
)

const currentAcc = computed(() => {
  if (mode.value === 'budget') return Math.min(92, 60 + 20 * (1 - Math.exp(-budget.value / 6)) + 3 * (budget.value / 32))
  return Math.min(92, 65 + 17 * (1 - Math.exp(-(votes.value - 1) / 2.5)))
})

const dot = computed(() => {
  const t = mode.value === 'budget' ? budget.value / 32 : (votes.value - 1) / 15
  const px = PAD + t * (W - PAD * 2)
  const py = H - PAD - ((currentAcc.value - 55) / (92 - 55)) * (H - PAD * 2)
  return { x: px.toFixed(1), y: py.toFixed(1) }
})

const costHint = computed(() => {
  if (mode.value === 'budget') {
    const b = budget.value
    if (b < 2) return '几乎不思考：简单事实题够用，复杂推理会直接猜'
    if (b < 10) return '中等思考：多数任务的最佳性价比区间'
    return '长思考：难题收益明显，但 token 成本线性上升——简单题用它是浪费'
  }
  const v = votes.value
  if (v < 3) return '单次或少量采样：收益有限，本质上还是单路径推理'
  if (v < 9) return '多数投票开始生效：错误路径被投票稀释'
  return '大量采样：准确率趋近饱和，注意成本 = N × 单次推理'
})
</script>

<template>
  <div class="tt-demo">
    <div class="tt-tabs">
      <button class="tt-tab" :class="{ active: mode === 'budget' }" @click="mode = 'budget'">思维链预算</button>
      <button class="tt-tab" :class="{ active: mode === 'votes' }" @click="mode = 'votes'">自一致性投票</button>
    </div>

    <div class="tt-slider">
      <label v-if="mode === 'budget'">
        <span>思考预算 <b>{{ (budget * 1000).toFixed(0) }} token</b></span>
        <input v-model.number="budget" type="range" min="0.3" max="32" step="0.3" />
      </label>
      <label v-else>
        <span>采样次数 N <b>{{ votes }}</b></span>
        <input v-model.number="votes" type="range" min="1" max="16" step="1" />
      </label>
    </div>

    <div class="tt-chart">
      <svg :viewBox="`0 0 ${W} ${H}`" class="tt-svg">
        <line :x1="PAD" :y1="H - PAD" :x2="W - PAD" :y2="H - PAD" stroke="var(--vp-c-divider)" />
        <line :x1="PAD" :y1="PAD" :x2="PAD" :y2="H - PAD" stroke="var(--vp-c-divider)" />
        <polyline :points="polyline" fill="none" stroke="#6c8cff" stroke-width="2.2" stroke-linecap="round" />
        <circle :cx="dot.x" :cy="dot.y" r="5" fill="#34e4b0" stroke="var(--vp-c-bg)" stroke-width="2" />
        <text x="8" :y="PAD - 8" fill="var(--vp-c-text-3)" font-size="9" font-family="monospace">准确率 %</text>
        <text :x="W - PAD - 30" :y="H - PAD + 16" fill="var(--vp-c-text-3)" font-size="9" font-family="monospace">
          {{ mode === 'budget' ? '思考 token' : '采样次数' }}
        </text>
      </svg>
    </div>

    <div class="tt-result">
      <span class="tt-result-label">估算准确率</span>
      <span class="tt-result-val">{{ currentAcc.toFixed(1) }}%</span>
      <span class="tt-result-note">（示意曲线：真实收益因任务难度差异很大）</span>
    </div>

    <p class="tt-hint">{{ costHint }}。</p>
  </div>
</template>

<style scoped>
.tt-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.tt-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
}

.tt-tab {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  border-radius: 7px;
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.tt-tab.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
}

.tt-slider {
  margin-bottom: 12px;
}

.tt-slider label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11.5px;
  color: var(--vp-c-text-2);
}

.tt-slider b {
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
}

.tt-slider input[type='range'] {
  width: 100%;
  accent-color: var(--vp-c-brand-1);
}

.tt-chart {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  margin-bottom: 10px;
  padding: 4px;
}

.tt-svg {
  width: 100%;
  height: auto;
  display: block;
}

.tt-result {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.tt-result-label {
  font-size: 10.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.tt-result-val {
  font-size: 20px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
}

.tt-result-note {
  font-size: 10px;
  color: var(--vp-c-text-3);
}

.tt-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}
</style>
