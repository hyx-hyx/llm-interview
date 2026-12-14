<script setup>
import { computed, ref } from 'vue'

const step = ref(0)
const layers = ref(32)
const heads = ref(32)
const dHead = ref(128)
const seqLen = ref(32768)
const precision = ref(2)

const noCacheCost = computed(() => (step.value * (step.value + 1)) / 2)
const withCacheCost = computed(() => step.value)
const maxCost = computed(() => Math.max(1, (24 * 25) / 2))

const kvBytes = computed(() => 2 * layers.value * heads.value * dHead.value * seqLen.value * precision.value)
const kvGB = computed(() => kvBytes.value / 1024 ** 3)
const weightGB = 14

const presets = [
  { name: 'LLaMA-2 7B · 8k', l: 32, h: 32, d: 128, n: 8192 },
  { name: 'LLaMA-2 7B · 32k', l: 32, h: 32, d: 128, n: 32768 },
  { name: 'Qwen2.5 72B · 32k', l: 80, h: 64, d: 128, n: 32768 },
  { name: '70B · 128k', l: 80, h: 64, d: 128, n: 131072 }
]

function applyPreset(p) {
  layers.value = p.l
  heads.value = p.h
  dHead.value = p.d
  seqLen.value = p.n
}

function advance() {
  if (step.value < 24) step.value++
}

function reset() {
  step.value = 0
}

const kvCompareWidth = computed(() => Math.min(100, (kvGB.value / (weightGB * 3)) * 100))
const weightCompareWidth = computed(() => Math.min(100, (weightGB / (weightGB * 3)) * 100))

function fmtGB(n) {
  return n >= 1 ? n.toFixed(2) + ' GB' : (n * 1024).toFixed(0) + ' MB'
}
</script>

<template>
  <div class="kv-demo">
    <div class="kv-part">
      <div class="kv-part-title">① 为什么需要 KV Cache：逐 Token 的计算量</div>
      <div class="kv-tokens">
        <span v-for="i in 8" :key="i" class="kv-token" :class="{ computed: i <= step, fresh: i === step }">
          {{ i }}
        </span>
      </div>
      <div class="kv-costs">
        <div class="kv-cost-row">
          <span class="kv-cost-label">无 Cache</span>
          <div class="kv-cost-bg">
            <div class="kv-cost-bar no" :style="{ width: (noCacheCost / maxCost) * 100 + '%' }"></div>
            <span class="kv-cost-num">{{ noCacheCost }} 次位置计算</span>
          </div>
        </div>
        <div class="kv-cost-row">
          <span class="kv-cost-label">有 Cache</span>
          <div class="kv-cost-bg">
            <div class="kv-cost-bar yes" :style="{ width: (withCacheCost / maxCost) * 100 + '%' }"></div>
            <span class="kv-cost-num">{{ withCacheCost }} 次位置计算</span>
          </div>
        </div>
      </div>
      <div class="kv-actions">
        <button class="kv-btn" @click="advance">生成下一个 Token</button>
        <button class="kv-btn ghost" @click="reset">重置</button>
        <span class="kv-step">已生成 {{ step }} 个 Token</span>
      </div>
      <p class="kv-note">
        无 Cache 时每步都要重算全部历史位置——总量是等差数列 $n(n+1)/2$，随长度平方增长；有 Cache 时每步只算新 Token，总量是 $n$。这是自回归推理最基础的优化。
      </p>
    </div>

    <div class="kv-part">
      <div class="kv-part-title">② KV Cache 要占多少显存</div>
      <div class="kv-presets">
        <button v-for="p in presets" :key="p.name" class="kv-preset" @click="applyPreset(p)">
          {{ p.name }}
        </button>
      </div>
      <div class="kv-sliders">
        <label>
          <span>层数 L <b>{{ layers }}</b></span>
          <input v-model.number="layers" type="range" min="16" max="96" step="8" />
        </label>
        <label>
          <span>头数 h <b>{{ heads }}</b></span>
          <input v-model.number="heads" type="range" min="8" max="64" step="8" />
        </label>
        <label>
          <span>序列长度 n <b>{{ (seqLen / 1024).toFixed(0) }}k</b></span>
          <input v-model.number="seqLen" type="range" min="1024" max="131072" step="1024" />
        </label>
        <label>
          <span>精度 <b>{{ precision === 2 ? 'FP16' : 'INT8' }}</b></span>
          <input v-model.number="precision" type="range" min="1" max="2" step="1" />
        </label>
      </div>
      <div class="kv-formula">
        KV 显存 = 2 × L × h × d_head × n × {{ precision }}B = <b>{{ fmtGB(kvGB) }}</b>
      </div>
      <div class="kv-compare">
        <div class="kv-compare-row">
          <span class="kv-compare-label">模型权重 (FP16 7B)</span>
          <div class="kv-compare-bg">
            <div class="kv-compare-bar w" :style="{ width: weightCompareWidth + '%' }"></div>
          </div>
          <span class="kv-compare-val">14 GB</span>
        </div>
        <div class="kv-compare-row">
          <span class="kv-compare-label">KV Cache</span>
          <div class="kv-compare-bg">
            <div class="kv-compare-bar kv" :style="{ width: kvCompareWidth + '%' }"></div>
          </div>
          <span class="kv-compare-val highlight">{{ fmtGB(kvGB) }}</span>
        </div>
      </div>
      <p class="kv-warning">
        长上下文推理时 KV Cache 可能超过模型权重本身——这就是 PagedAttention（分页管理）、GQA/MQA（减少 KV 头数）、量化 KV 这些优化存在的理由。
      </p>
    </div>
  </div>
</template>

<style scoped>
.kv-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 20px 0;
}

.kv-part {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 18px 20px;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.kv-part-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  margin-bottom: 12px;
}

.kv-tokens {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.kv-token {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  transition: all 0.2s;
}

.kv-token.computed {
  border-color: rgba(52, 228, 176, 0.4);
  background: rgba(52, 228, 176, 0.1);
  color: var(--vp-c-brand-1);
}

.kv-token.fresh {
  background: var(--vp-c-brand-1);
  color: #04110c;
  border-color: var(--vp-c-brand-1);
  font-weight: 800;
}

.kv-costs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.kv-cost-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.kv-cost-label {
  width: 58px;
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
  flex-shrink: 0;
}

.kv-cost-bg {
  flex: 1;
  height: 18px;
  background: rgba(148, 163, 184, 0.1);
  border-radius: 5px;
  position: relative;
  overflow: hidden;
}

.kv-cost-bar {
  height: 100%;
  border-radius: 5px;
  transition: width 0.3s ease;
}

.kv-cost-bar.no {
  background: linear-gradient(90deg, rgba(255, 122, 182, 0.65), rgba(255, 122, 182, 0.35));
}

.kv-cost-bar.yes {
  background: linear-gradient(90deg, #34e4b0, #6c8cff);
}

.kv-cost-num {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 10px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  padding: 1px 5px;
  border-radius: 4px;
}

.kv-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.kv-btn {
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

.kv-btn:hover {
  background: rgba(52, 228, 176, 0.2);
}

.kv-btn.ghost {
  border-color: var(--vp-c-divider);
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
}

.kv-step {
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.kv-note,
.kv-warning {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

.kv-warning {
  color: var(--vp-c-text-2);
  background: rgba(255, 180, 84, 0.07);
  border: 1px solid rgba(255, 180, 84, 0.22);
  border-radius: 8px;
  padding: 8px 10px;
}

.kv-presets {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.kv-preset {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  border-radius: 7px;
  padding: 4px 10px;
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  cursor: pointer;
  transition: all 0.2s;
}

.kv-preset:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.kv-sliders {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}

.kv-sliders label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11.5px;
  color: var(--vp-c-text-2);
}

.kv-sliders b {
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
}

.kv-sliders input[type='range'] {
  accent-color: var(--vp-c-brand-1);
}

.kv-formula {
  font-size: 12px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 12px;
}

.kv-formula b {
  color: var(--vp-c-brand-1);
  font-size: 13px;
}

.kv-compare {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 8px;
}

.kv-compare-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.kv-compare-label {
  width: 132px;
  font-size: 10.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
  flex-shrink: 0;
}

.kv-compare-bg {
  flex: 1;
  height: 14px;
  background: rgba(148, 163, 184, 0.1);
  border-radius: 5px;
  overflow: hidden;
}

.kv-compare-bar {
  height: 100%;
  border-radius: 5px;
  transition: width 0.25s ease;
}

.kv-compare-bar.w {
  background: rgba(108, 140, 255, 0.5);
}

.kv-compare-bar.kv {
  background: linear-gradient(90deg, #ffb454, #ff7ab6);
}

.kv-compare-val {
  width: 72px;
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
  text-align: right;
  flex-shrink: 0;
}

.kv-compare-val.highlight {
  color: #ffb454;
  font-weight: 700;
}

@media (max-width: 720px) {
  .kv-sliders {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
