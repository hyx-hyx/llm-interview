<script setup>
import { computed, ref } from 'vue'

const tokens = [
  { text: '苹果', experts: [0, 3], domain: '水果/常识' },
  { text: '股价', experts: [1, 4], domain: '金融/常识' },
  { text: '扣篮', experts: [2, 5], domain: '体育/常识' },
  { text: '面试', experts: [6, 3], domain: '职业/常识' },
  { text: '写代码', experts: [7, 4], domain: '编程/常识' }
]

const expertNames = ['水果', '金融', '体育', '常识', '通用', '动作', '职业', '编程']
const counts = ref([0, 0, 0, 0, 0, 0, 0, 0])
const last = ref(null)
const isMoe = ref(true)

const total = computed(() => 8 * 7)
const active = computed(() => (isMoe.value ? 2 * 7 : 8 * 7))

function route(t) {
  last.value = t
  const next = counts.value.slice()
  for (const e of t.experts) next[e]++
  counts.value = next
}

function reset() {
  counts.value = [0, 0, 0, 0, 0, 0, 0, 0]
  last.value = null
}

const maxCount = computed(() => Math.max(...counts.value))
const minCount = computed(() => Math.min(...counts.value))
const imbalanced = computed(() => maxCount.value > 0 && maxCount.value >= minCount.value + 2)
</script>

<template>
  <div class="moe-demo">
    <div class="moe-head">
      <div class="moe-stat">
        <span class="moe-stat-label">总参数</span>
        <span class="moe-stat-val">{{ total }}B</span>
      </div>
      <div class="moe-stat">
        <span class="moe-stat-label">每 Token 激活</span>
        <span class="moe-stat-val accent">{{ active }}B（{{ ((active / total) * 100).toFixed(0) }}%）</span>
      </div>
      <div class="moe-toggle">
        <button class="moe-toggle-btn" :class="{ active: !isMoe }" @click="isMoe = false">Dense</button>
        <button class="moe-toggle-btn" :class="{ active: isMoe }" @click="isMoe = true">MoE (Top-2)</button>
      </div>
    </div>

    <div class="moe-tokens">
      <span class="moe-tokens-label">点击一个 Token：</span>
      <button
        v-for="t in tokens"
        :key="t.text"
        class="moe-token"
        :class="{ active: last && last.text === t.text }"
        @click="route(t)"
      >
        {{ t.text }}
      </button>
      <button class="moe-reset" @click="reset">重置</button>
    </div>

    <div class="moe-experts">
      <div
        v-for="(name, i) in expertNames"
        :key="i"
        class="moe-expert"
        :class="{ hit: last && last.experts.includes(i), dense: !isMoe }"
      >
        <div class="moe-expert-name">专家 {{ i + 1 }} · {{ name }}</div>
        <div class="moe-expert-bar">
          <div class="moe-expert-fill" :style="{ width: Math.min(100, counts[i] * 25) + '%' }"></div>
        </div>
        <div class="moe-expert-count">被路由 {{ counts[i] }} 次</div>
      </div>
    </div>

    <div class="moe-info">
      <span v-if="last" class="moe-route">
        「{{ last.text }}」（{{ last.domain }}）→ Top-2 专家：专家 {{ last.experts[0] + 1 }}、专家 {{ last.experts[1] + 1 }}
      </span>
      <span v-else class="moe-route dim">点击上方 Token 查看路由结果</span>
    </div>

    <div v-if="imbalanced" class="moe-warn">
      负载不均：有专家被路由次数明显偏多（max {{ maxCount }} / min {{ minCount }}）——现实中需要辅助损失（aux loss）或 expert dropout 做负载均衡，否则热门专家会成为瓶颈。
    </div>

    <p class="moe-hint">
      Dense 切换可对比：同样 56B 总参数，Dense 每个 Token 要算全部 56B，MoE 只激活 2 个专家共 14B——这就是「用参数换容量、不用参数换计算」。
    </p>
  </div>
</template>

<style scoped>
.moe-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.moe-head {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.moe-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.moe-stat-label {
  font-size: 10px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.moe-stat-val {
  font-size: 16px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}

.moe-stat-val.accent {
  color: var(--vp-c-brand-1);
  font-size: 13px;
}

.moe-toggle {
  margin-left: auto;
  display: flex;
  gap: 4px;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  padding: 3px;
}

.moe-toggle-btn {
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

.moe-toggle-btn.active {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
}

.moe-tokens {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.moe-tokens-label {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.moe-token {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  border-radius: 7px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.moe-token:hover {
  border-color: var(--vp-c-brand-1);
}

.moe-token.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.08);
}

.moe-reset {
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-3);
  border-radius: 7px;
  padding: 5px 10px;
  font-size: 11px;
  cursor: pointer;
  font-family: inherit;
}

.moe-experts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.moe-expert {
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
  padding: 8px 10px;
  transition: all 0.2s;
}

.moe-expert.hit {
  border-color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.07);
  box-shadow: 0 0 0 1px rgba(52, 228, 176, 0.3);
}

.moe-expert.hit .moe-expert-name {
  color: var(--vp-c-brand-1);
}

.moe-expert.dense {
  opacity: 0.85;
}

.moe-expert-name {
  font-size: 11px;
  font-weight: 700;
  color: var(--vp-c-text-2);
  margin-bottom: 6px;
}

.moe-expert-bar {
  height: 5px;
  border-radius: 3px;
  background: rgba(148, 163, 184, 0.12);
  overflow: hidden;
  margin-bottom: 4px;
}

.moe-expert-fill {
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, #34e4b0, #6c8cff);
  transition: width 0.25s ease;
}

.moe-expert-count {
  font-size: 9.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.moe-info {
  font-size: 12px;
  margin-bottom: 10px;
}

.moe-route {
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
}

.moe-route.dim {
  color: var(--vp-c-text-3);
}

.moe-warn {
  font-size: 11.5px;
  line-height: 1.65;
  color: #ffb454;
  background: rgba(255, 180, 84, 0.07);
  border: 1px solid rgba(255, 180, 84, 0.25);
  border-radius: 8px;
  padding: 8px 10px;
  margin-bottom: 10px;
}

.moe-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 720px) {
  .moe-experts {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
