<script setup>
import { computed, ref } from 'vue'

const models = [
  { name: '1B', n: 1e9 },
  { name: '3B', n: 3e9 },
  { name: '7B', n: 7e9 },
  { name: '13B', n: 1.3e10 },
  { name: '70B', n: 7e10 },
  { name: '175B', n: 1.75e11 }
]
const mi = ref(2)
const dLog = ref(12.3)

const N = computed(() => models[mi.value].n)
const D = computed(() => Math.pow(10, dLog.value))

const lossAt = (n, d) => 1.69 + 406.4 / Math.pow(n, 0.34) + 410.7 / Math.pow(d, 0.28)

const loss = computed(() => lossAt(N.value, D.value))
const optimalD = computed(() => 20 * N.value)
const ratio = computed(() => D.value / N.value)

const status = computed(() => {
  if (ratio.value < 10) return { text: '训练不足：数据量相对参数太少，loss 没降到位', cls: 'low' }
  if (ratio.value <= 40) return { text: '接近 Chinchilla 最优配比（D ≈ 20N）', cls: 'ok' }
  return { text: '数据冗余：继续加数据的边际收益已经很小', cls: 'warn' }
})

const computeFlops = computed(() => 6 * N.value * D.value)

function fmtNum(n) {
  if (n >= 1e21) return (n / 1e21).toFixed(2) + ' ZFLOPs'
  if (n >= 1e18) return (n / 1e18).toFixed(2) + ' EFLOPs'
  return (n / 1e15).toFixed(2) + ' PFLOPs'
}

function fmtTokens(n) {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T'
  if (n >= 1e9) return (n / 1e9).toFixed(0) + 'B'
  return n.toFixed(0)
}

const W = 460
const H = 170
const PAD = 34

const dMin = 1e10
const dMax = 1e13
const lMin = 1.7
const lMax = 4.6

const curve = computed(() => {
  const pts = []
  for (let i = 0; i <= 48; i++) {
    const d = dMin * Math.pow(dMax / dMin, i / 48)
    const l = Math.min(lMax, Math.max(lMin, lossAt(N.value, d)))
    const x = PAD + (i / 48) * (W - PAD * 2)
    const y = H - PAD - ((l - lMin) / (lMax - lMin)) * (H - PAD * 2)
    pts.push(x.toFixed(1) + ',' + y.toFixed(1))
  }
  return pts.join(' ')
})

const dot = computed(() => {
  const t = Math.log(D.value / dMin) / Math.log(dMax / dMin)
  const x = PAD + t * (W - PAD * 2)
  const l = Math.min(lMax, Math.max(lMin, loss.value))
  const y = H - PAD - ((l - lMin) / (lMax - lMin)) * (H - PAD * 2)
  return { x: x.toFixed(1), y: y.toFixed(1) }
})

const optX = computed(() => {
  const t = Math.log(Math.min(optimalD.value, dMax) / dMin) / Math.log(dMax / dMin)
  return (PAD + t * (W - PAD * 2)).toFixed(1)
})
</script>

<template>
  <div class="sc-demo">
    <div class="sc-controls">
      <label class="sc-model">
        <span>模型参数量</span>
        <div class="sc-model-btns">
          <button
            v-for="(m, i) in models"
            :key="m.name"
            class="sc-model-btn"
            :class="{ active: mi === i }"
            @click="mi = i"
          >
            {{ m.name }}
          </button>
        </div>
      </label>
      <label>
        <span>训练数据量 <b>{{ fmtTokens(D) }} tokens</b></span>
        <input v-model.number="dLog" type="range" min="10" max="13" step="0.05" />
      </label>
    </div>

    <div class="sc-chart">
      <svg :viewBox="`0 0 ${W} ${H}`" class="sc-svg">
        <line :x1="PAD" :y1="H - PAD" :x2="W - PAD" :y2="H - PAD" stroke="var(--vp-c-divider)" stroke-width="1" />
        <line :x1="PAD" :y1="PAD" :x2="PAD" :y2="H - PAD" stroke="var(--vp-c-divider)" stroke-width="1" />
        <polyline :points="curve" fill="none" stroke="#6c8cff" stroke-width="2.2" stroke-linecap="round" />
        <line :x1="optX" :y1="PAD" :x2="optX" :y2="H - PAD" stroke="rgba(52,228,176,0.5)" stroke-width="1" stroke-dasharray="4 4" />
        <text :x="Number(optX) + 4" :y="PAD + 10" fill="#34e4b0" font-size="9" font-family="monospace">最优 D ≈ 20N</text>
        <circle :cx="dot.x" :cy="dot.y" r="5" fill="#ffb454" stroke="var(--vp-c-bg)" stroke-width="2" />
        <text x="10" :y="PAD - 8" fill="var(--vp-c-text-3)" font-size="9" font-family="monospace">loss</text>
        <text :x="W - PAD - 40" :y="H - PAD + 16" fill="var(--vp-c-text-3)" font-size="9" font-family="monospace">数据量 (log)</text>
      </svg>
    </div>

    <div class="sc-stats">
      <div class="sc-stat">
        <div class="sc-stat-label">估算 loss</div>
        <div class="sc-stat-val big">{{ loss.toFixed(2) }}</div>
      </div>
      <div class="sc-stat">
        <div class="sc-stat-label">当前 D/N</div>
        <div class="sc-stat-val">{{ ratio.toFixed(0) }}</div>
      </div>
      <div class="sc-stat">
        <div class="sc-stat-label">最优数据量</div>
        <div class="sc-stat-val">{{ fmtTokens(optimalD) }}</div>
      </div>
      <div class="sc-stat">
        <div class="sc-stat-label">训练算力 (6ND)</div>
        <div class="sc-stat-val">{{ fmtNum(computeFlops) }}</div>
      </div>
    </div>

    <div class="sc-status" :class="status.cls">{{ status.text }}</div>

    <p class="sc-hint">
      曲线基于 Chinchilla 拟合公式（L = 1.69 + 406.4/N^0.34 + 410.7/D^0.28）。它讲的故事：同样的算力下，参数和数据要匹配增长——「大模型 = 大参数」是过时认知，数据不够大，参数再大也是浪费。
    </p>
  </div>
</template>

<style scoped>
.sc-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.sc-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 12px;
}

.sc-model span,
.sc-controls label > span {
  font-size: 11.5px;
  color: var(--vp-c-text-2);
  display: block;
  margin-bottom: 6px;
}

.sc-controls b {
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
}

.sc-model-btns {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.sc-model-btn {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  border-radius: 7px;
  padding: 4px 12px;
  font-size: 11.5px;
  font-weight: 700;
  font-family: var(--vp-font-family-mono);
  cursor: pointer;
  transition: all 0.2s;
}

.sc-model-btn.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
}

.sc-controls input[type='range'] {
  width: 100%;
  accent-color: var(--vp-c-brand-1);
}

.sc-chart {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  margin-bottom: 12px;
  padding: 4px;
}

.sc-svg {
  width: 100%;
  height: auto;
  display: block;
}

.sc-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}

.sc-stat {
  background: var(--vp-c-bg-soft);
  border-radius: 9px;
  padding: 8px 12px;
}

.sc-stat-label {
  font-size: 10px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  margin-bottom: 3px;
}

.sc-stat-val {
  font-size: 14px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}

.sc-stat-val.big {
  font-size: 17px;
  color: #6c8cff;
}

.sc-status {
  font-size: 12px;
  font-weight: 700;
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 10px;
}

.sc-status.ok {
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.08);
  border: 1px solid rgba(52, 228, 176, 0.3);
}

.sc-status.low {
  color: #ff7ab6;
  background: rgba(255, 122, 182, 0.06);
  border: 1px solid rgba(255, 122, 182, 0.3);
}

.sc-status.warn {
  color: #ffb454;
  background: rgba(255, 180, 84, 0.06);
  border: 1px solid rgba(255, 180, 84, 0.3);
}

.sc-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 640px) {
  .sc-stats {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
