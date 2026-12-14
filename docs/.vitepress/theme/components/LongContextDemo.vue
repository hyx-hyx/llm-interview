<script setup>
import { computed, ref } from 'vue'

const tab = ref('needle')
const pos = ref(50)
const len = ref(8)
const yarn = ref(false)

const W = 460
const H = 170
const PAD = 36

const needleCurve = computed(() => {
  const pts = []
  for (let i = 0; i <= 40; i++) {
    const t = i / 40
    const acc = 0.93 - 0.28 * Math.sin(Math.PI * t)
    const x = PAD + t * (W - PAD * 2)
    const y = H - PAD - acc * (H - PAD * 2)
    pts.push(x.toFixed(1) + ',' + y.toFixed(1))
  }
  return pts.join(' ')
})

const needleDot = computed(() => {
  const t = pos.value / 100
  const acc = 0.93 - 0.28 * Math.sin(Math.PI * t)
  const x = PAD + t * (W - PAD * 2)
  const y = H - PAD - acc * (H - PAD * 2)
  return { x: x.toFixed(1), y: y.toFixed(1), acc }
})

const extCurves = computed(() => {
  const normal = []
  const pam = []
  for (let i = 0; i <= 48; i++) {
    const L = 1 * Math.pow(32, i / 48)
    const nAcc = L <= 4 ? 0.93 : 0.88 * Math.exp(-(L - 4) / 7) + 0.04
    const yAcc = L <= 4 ? 0.93 : 0.9 - 0.1 * (Math.log(L / 4) / Math.log(8))
    const x = PAD + (i / 48) * (W - PAD * 2)
    normal.push(x.toFixed(1) + ',' + (H - PAD - nAcc * (H - PAD * 2)).toFixed(1))
    pam.push(x.toFixed(1) + ',' + (H - PAD - yAcc * (H - PAD * 2)).toFixed(1))
  }
  return { normal: normal.join(' '), yarn: pam.join(' ') }
})

const lenDot = computed(() => {
  const t = Math.log(len.value) / Math.log(32)
  const L = len.value
  const nAcc = L <= 4 ? 0.93 : 0.88 * Math.exp(-(L - 4) / 7) + 0.04
  const yAcc = L <= 4 ? 0.93 : 0.9 - 0.1 * (Math.log(L / 4) / Math.log(8))
  const acc = yarn.value ? yAcc : nAcc
  return {
    x: (PAD + t * (W - PAD * 2)).toFixed(1),
    y: (H - PAD - acc * (H - PAD * 2)).toFixed(1),
    acc
  }
})
</script>

<template>
  <div class="lc-demo">
    <div class="lc-tabs">
      <button class="lc-tab" :class="{ active: tab === 'needle' }" @click="tab = 'needle'">大海捞针</button>
      <button class="lc-tab" :class="{ active: tab === 'ext' }" @click="tab = 'ext'">长度外推</button>
    </div>

    <div v-if="tab === 'needle'" class="lc-panel">
      <div class="lc-slider">
        <label>
          <span>关键信息位置 <b>{{ pos }}%</b></span>
          <input v-model.number="pos" type="range" min="0" max="100" step="1" />
        </label>
      </div>
      <div class="lc-chart">
        <svg :viewBox="`0 0 ${W} ${H}`" class="lc-svg">
          <line :x1="PAD" :y1="H - PAD" :x2="W - PAD" :y2="H - PAD" stroke="var(--vp-c-divider)" />
          <line :x1="PAD" :y1="PAD" :x2="PAD" :y2="H - PAD" stroke="var(--vp-c-divider)" />
          <polyline :points="needleCurve" fill="none" stroke="#6c8cff" stroke-width="2.2" stroke-linecap="round" />
          <circle :cx="needleDot.x" :cy="needleDot.y" r="5" fill="#ffb454" stroke="var(--vp-c-bg)" stroke-width="2" />
          <text x="8" :y="PAD - 8" fill="var(--vp-c-text-3)" font-size="9" font-family="monospace">召回率</text>
          <text :x="W - PAD - 26" :y="H - PAD + 16" fill="var(--vp-c-text-3)" font-size="9" font-family="monospace">位置</text>
        </svg>
      </div>
      <div class="lc-result">
        当前位置召回率 ≈ <b>{{ (needleDot.acc * 100).toFixed(0) }}%</b>
        <span class="lc-note">U 形曲线：开头和结尾记得清，中间最容易丢（Lost in the Middle）</span>
      </div>
    </div>

    <div v-else class="lc-panel">
      <div class="lc-top">
        <div class="lc-slider">
          <label>
            <span>推理长度 <b>{{ len }}k</b>（训练长度 4k）</span>
            <input v-model.number="len" type="range" min="1" max="32" step="1" />
          </label>
        </div>
        <div class="lc-toggle">
          <button class="lc-mode" :class="{ active: !yarn }" @click="yarn = false">标准 RoPE</button>
          <button class="lc-mode" :class="{ active: yarn }" @click="yarn = true">YaRN 插值</button>
        </div>
      </div>
      <div class="lc-chart">
        <svg :viewBox="`0 0 ${W} ${H}`" class="lc-svg">
          <line :x1="PAD" :y1="H - PAD" :x2="W - PAD" :y2="H - PAD" stroke="var(--vp-c-divider)" />
          <line :x1="PAD" :y1="PAD" :x2="PAD" :y2="H - PAD" stroke="var(--vp-c-divider)" />
          <polyline :points="extCurves.normal" fill="none" stroke="rgba(255,122,182,0.55)" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 4" />
          <polyline :points="extCurves.yarn" fill="none" stroke="#34e4b0" stroke-width="2.2" stroke-linecap="round" />
          <circle :cx="lenDot.x" :cy="lenDot.y" r="5" fill="#ffb454" stroke="var(--vp-c-bg)" stroke-width="2" />
          <text x="8" :y="PAD - 8" fill="var(--vp-c-text-3)" font-size="9" font-family="monospace">准确率</text>
        </svg>
      </div>
      <div class="lc-legend">
        <span class="lc-legend-item"><i class="lc-dot normal"></i>标准 RoPE（超出 4k 断崖）</span>
        <span class="lc-legend-item"><i class="lc-dot yarn"></i>YaRN 插值（平滑外推）</span>
      </div>
      <div class="lc-result">
        当前 {{ len }}k 估算准确率 ≈ <b>{{ (lenDot.acc * 100).toFixed(0) }}%</b>
        <span class="lc-note">{{ yarn ? '位置插值让超出训练长度的位置也能被正确处理' : '超出训练长度后模型对位置感知崩坏，输出质量断崖下跌' }}</span>
      </div>
    </div>

    <p class="lc-hint">
      长上下文不是「窗口写多大就多准」：中间位置的信息利用最差；超出训练长度的部分需要 RoPE 插值（PI/NTK/YaRN）才能工作。真实模型常做长上下文继续训练 + 外推配置，并用 RULER、大海捞针等基准实测。
    </p>
  </div>
</template>

<style scoped>
.lc-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.lc-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
}

.lc-tab {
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

.lc-tab.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
}

.lc-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.lc-slider {
  flex: 1;
  min-width: 200px;
  margin-bottom: 10px;
}

.lc-slider label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11.5px;
  color: var(--vp-c-text-2);
}

.lc-slider b {
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
}

.lc-slider input[type='range'] {
  width: 100%;
  accent-color: var(--vp-c-brand-1);
}

.lc-toggle {
  display: flex;
  gap: 4px;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  padding: 3px;
}

.lc-mode {
  border: none;
  background: transparent;
  color: var(--vp-c-text-3);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 700;
  font-family: var(--vp-font-family-mono);
  cursor: pointer;
  transition: all 0.2s;
}

.lc-mode.active {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
}

.lc-chart {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 4px;
  margin-bottom: 10px;
}

.lc-svg {
  width: 100%;
  height: auto;
  display: block;
}

.lc-legend {
  display: flex;
  gap: 14px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.lc-legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10.5px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}

.lc-dot {
  width: 14px;
  height: 3px;
  border-radius: 2px;
  display: inline-block;
}

.lc-dot.normal {
  background: rgba(255, 122, 182, 0.7);
}

.lc-dot.yarn {
  background: #34e4b0;
}

.lc-result {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  flex-wrap: wrap;
}

.lc-result b {
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 15px;
}

.lc-note {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.lc-hint {
  margin: 12px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}
</style>
