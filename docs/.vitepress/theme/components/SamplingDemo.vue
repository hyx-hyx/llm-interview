<script setup>
import { computed, ref } from 'vue'

const candidates = [
  { word: '好', logit: 2.0 },
  { word: '不错', logit: 1.2 },
  { word: '棒', logit: 0.9 },
  { word: '热', logit: 0.4 },
  { word: '冷', logit: 0.1 }
]

const temp = ref(0.8)
const topK = ref(5)
const topP = ref(0.9)
const samples = ref([])

const dist = computed(() => {
  const t = Math.max(0.05, temp.value)
  const scaled = candidates.map((c) => ({ ...c, s: c.logit / t }))
  const maxS = Math.max(...scaled.map((x) => x.s))
  const exps = scaled.map((x) => ({ ...x, e: Math.exp(x.s - maxS) }))
  const sum = exps.reduce((a, x) => a + x.e, 0)
  let probs = exps.map((x) => ({ ...x, prob: x.e / sum }))

  const sorted = [...probs].sort((a, b) => b.prob - a.prob)
  const keepK = new Set(sorted.slice(0, topK.value).map((x) => x.word))

  let cum = 0
  const keepP = new Set()
  for (const x of sorted) {
    if (!keepK.has(x.word)) continue
    if (cum >= topP.value) break
    keepP.add(x.word)
    cum += x.prob
  }

  const filtered = probs.map((x) => ({ ...x, final: keepK.has(x.word) && keepP.has(x.word) ? x.prob : 0 }))
  const fsum = filtered.reduce((a, x) => a + x.final, 0) || 1
  return filtered.map((x) => ({ ...x, finalProb: x.final / fsum }))
})

function sampleOnce() {
  const r = Math.random()
  let acc = 0
  let picked = dist.value[0].word
  for (const x of dist.value) {
    acc += x.finalProb
    if (r <= acc) {
      picked = x.word
      break
    }
  }
  samples.value = [...samples.value.slice(-29), picked]
}

function sampleMany() {
  const next = [...samples.value]
  for (let i = 0; i < 20; i++) {
    const r = Math.random()
    let acc = 0
    let picked = dist.value[0].word
    for (const x of dist.value) {
      acc += x.finalProb
      if (r <= acc) {
        picked = x.word
        break
      }
    }
    next.push(picked)
  }
  samples.value = next.slice(-40)
}

function clearSamples() {
  samples.value = []
}

const counts = computed(() => {
  const c = {}
  for (const s of samples.value) c[s] = (c[s] || 0) + 1
  return c
})

const modeHint = computed(() => {
  if (temp.value <= 0.3) return '低温：几乎总选最高概率词，输出稳定、适合事实问答'
  if (temp.value >= 1.4) return '高温：长尾词也有机会，输出发散，适合创意写作但也更容易跑偏'
  return '中温：保留一定随机性，是对话类应用的常用区间（0.7-1.0）'
})
</script>

<template>
  <div class="samp-demo">
    <div class="samp-sentence">今天天气真 <span class="samp-blank">___</span></div>

    <div class="samp-controls">
      <label>
        <span>Temperature <b>{{ temp.toFixed(1) }}</b></span>
        <input v-model.number="temp" type="range" min="0.2" max="2" step="0.1" />
      </label>
      <label>
        <span>Top-k <b>{{ topK }}</b></span>
        <input v-model.number="topK" type="range" min="1" :max="candidates.length" step="1" />
      </label>
      <label>
        <span>Top-p <b>{{ topP.toFixed(2) }}</b></span>
        <input v-model.number="topP" type="range" min="0.3" max="1" step="0.05" />
      </label>
    </div>

    <div class="samp-dist">
      <div v-for="d in dist" :key="d.word" class="samp-row" :class="{ dead: d.finalProb === 0 }">
        <span class="samp-word">{{ d.word }}</span>
        <div class="samp-bar-wrap">
          <div class="samp-bar" :style="{ width: (d.finalProb * 100).toFixed(1) + '%' }"></div>
        </div>
        <span class="samp-pct">{{ (d.finalProb * 100).toFixed(1) }}%</span>
      </div>
    </div>

    <div class="samp-actions">
      <button class="samp-btn" @click="sampleOnce">采样一次</button>
      <button class="samp-btn ghost" @click="sampleMany">采样 20 次</button>
      <button class="samp-btn ghost" @click="clearSamples">清空</button>
    </div>

    <div class="samp-result">
      <span class="samp-result-label">采样结果</span>
      <template v-if="samples.length">
        <span v-for="(s, i) in samples" :key="i" class="samp-chip">{{ s }}</span>
      </template>
      <span v-else class="samp-empty">还没有采样——先点一次试试</span>
    </div>

    <div v-if="samples.length" class="samp-counts">
      <span v-for="(n, w) in counts" :key="w" class="samp-count">{{ w }} × {{ n }}</span>
    </div>

    <p class="samp-hint">{{ modeHint }}。灰色划掉的是被 Top-k / Top-p 截断、或概率已趋近于零的候选——它们几乎不会被选中。</p>
  </div>
</template>

<style scoped>
.samp-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.samp-sentence {
  font-size: 17px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin-bottom: 16px;
}

.samp-blank {
  color: var(--vp-c-brand-1);
  border-bottom: 2px dashed var(--vp-c-brand-1);
  padding: 0 18px;
}

.samp-controls {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-bottom: 16px;
}

.samp-controls label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.samp-controls b {
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
}

.samp-controls input[type='range'] {
  width: 100%;
  accent-color: var(--vp-c-brand-1);
}

.samp-dist {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 14px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  margin-bottom: 14px;
}

.samp-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.samp-word {
  width: 42px;
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  text-align: right;
  flex-shrink: 0;
}

.samp-bar-wrap {
  flex: 1;
  height: 16px;
  background: rgba(148, 163, 184, 0.1);
  border-radius: 5px;
  overflow: hidden;
}

.samp-bar {
  height: 100%;
  border-radius: 5px;
  background: linear-gradient(90deg, #34e4b0, #6c8cff);
  transition: width 0.25s ease;
}

.samp-pct {
  width: 52px;
  font-size: 11.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
  text-align: right;
  flex-shrink: 0;
}

.samp-row.dead .samp-word {
  color: var(--vp-c-text-3);
  text-decoration: line-through;
}

.samp-row.dead .samp-pct {
  color: var(--vp-c-text-3);
}

.samp-actions {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}

.samp-btn {
  border: 1px solid var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.12);
  color: var(--vp-c-brand-1);
  border-radius: 8px;
  padding: 6px 14px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.samp-btn:hover {
  background: rgba(52, 228, 176, 0.2);
}

.samp-btn.ghost {
  border-color: var(--vp-c-divider);
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
}

.samp-result {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: 30px;
}

.samp-result-label {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  margin-right: 4px;
  font-family: var(--vp-font-family-mono);
}

.samp-chip {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
  border: 1px solid rgba(52, 228, 176, 0.3);
  border-radius: 6px;
  padding: 2px 8px;
  animation: chipIn 0.2s ease both;
}

@keyframes chipIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.samp-empty {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.samp-counts {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.samp-count {
  font-size: 11.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
}

.samp-hint {
  margin: 12px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 640px) {
  .samp-controls {
    grid-template-columns: 1fr;
  }
}
</style>
