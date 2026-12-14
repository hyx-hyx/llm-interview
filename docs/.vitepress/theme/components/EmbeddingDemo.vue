<script setup>
import { computed, ref } from 'vue'

const queries = ['怎么申请退款？', '物流多久能到？', '积分怎么用？']

const sentences = [
  { text: '签收后 7 天内可无理由退款', x: 62, y: 34, bm25: 2, vec: 0.92 },
  { text: '退货流程需要填写申请表', x: 48, y: 46, bm25: 0, vec: 0.81 },
  { text: '如何退回购买的商品', x: 70, y: 52, bm25: 1, vec: 0.78 },
  { text: '发票在退款后重新开具', x: 40, y: 62, bm25: 3, vec: 0.64 },
  { text: '会员积分按比例退回', x: 30, y: 50, bm25: 1, vec: 0.55 },
  { text: '物流一般 3 天送达', x: 78, y: 76, bm25: 0, vec: 0.21 },
  { text: '客服电话 400-xxx', x: 22, y: 78, bm25: 0, vec: 0.35 }
]

const queryPos = [
  { x: 60, y: 40 },
  { x: 80, y: 80 },
  { x: 28, y: 48 }
]

const mode = ref('vec')
const qi = ref(0)

const ranked = computed(() => {
  const list = sentences.map((s) => ({ ...s }))
  if (mode.value === 'vec') list.sort((a, b) => b.vec - a.vec)
  else list.sort((a, b) => b.bm25 - a.bm25)
  return list
})

const top3 = computed(() => ranked.value.slice(0, 3).map((s) => s.text))

const queryDot = computed(() => queryPos[qi.value])
</script>

<template>
  <div class="emb-demo">
    <div class="emb-top">
      <div class="emb-queries">
        <span class="emb-label">查询：</span>
        <button
          v-for="(q, i) in queries"
          :key="q"
          class="emb-query"
          :class="{ active: qi === i }"
          @click="qi = i"
        >
          {{ q }}
        </button>
      </div>
      <div class="emb-modes">
        <button class="emb-mode" :class="{ active: mode === 'bm25' }" @click="mode = 'bm25'">关键词 BM25</button>
        <button class="emb-mode" :class="{ active: mode === 'vec' }" @click="mode = 'vec'">向量检索</button>
      </div>
    </div>

    <div class="emb-body">
      <div class="emb-plot">
        <svg viewBox="0 0 100 100" class="emb-svg">
          <circle cx="50" cy="50" r="49" fill="transparent" stroke="var(--vp-c-divider)" stroke-dasharray="2 2" />
          <circle :cx="queryDot.x" :cy="queryDot.y" r="3" fill="#ffb454" />
          <text :x="queryDot.x + 4" :y="queryDot.y + 1" font-size="3.2" fill="#ffb454" font-family="monospace">Q</text>
          <template v-for="s in sentences" :key="s.text">
            <circle
              :cx="s.x"
              :cy="s.y"
              :r="top3.includes(s.text) ? 2.4 : 1.6"
              :fill="top3.includes(s.text) ? '#34e4b0' : 'rgba(148,163,184,0.5)'"
            />
          </template>
        </svg>
        <div class="emb-plot-label">嵌入空间（二维示意）</div>
      </div>

      <div class="emb-results">
        <div class="emb-result-head">{{ mode === 'vec' ? '向量相似度排序（语义）' : '关键词匹配排序（字面）' }}</div>
        <div
          v-for="(s, i) in ranked.slice(0, 5)"
          :key="s.text"
          class="emb-result-row"
          :class="{ top: i < 3 }"
        >
          <span class="emb-rank">{{ i + 1 }}</span>
          <span class="emb-text">{{ s.text }}</span>
          <span class="emb-score">
            {{ mode === 'vec' ? s.vec.toFixed(2) : 'BM25 ' + s.bm25 }}
          </span>
        </div>
      </div>
    </div>

    <p class="emb-hint">
      切换两种检索方式对比：BM25 只认字面词——「退款」能匹配到，但「如何退回商品」这种同义改写会被漏掉；向量检索按语义距离排序，但可能把「积分退回」这种弱相关结果也带进来。真实系统通常是<b>混合检索（BM25 + 向量）再 rerank</b>。
    </p>
  </div>
</template>

<style scoped>
.emb-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.emb-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.emb-queries {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.emb-label {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.emb-query {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  border-radius: 7px;
  padding: 4px 10px;
  font-size: 11.5px;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.emb-query.active {
  border-color: #ffb454;
  color: #ffb454;
  background: rgba(255, 180, 84, 0.08);
}

.emb-modes {
  display: flex;
  gap: 4px;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  padding: 3px;
}

.emb-mode {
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

.emb-mode.active {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
}

.emb-body {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 14px;
  margin-bottom: 12px;
}

.emb-plot {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 10px;
}

.emb-svg {
  width: 100%;
  display: block;
}

.emb-plot-label {
  text-align: center;
  font-size: 9.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  margin-top: 6px;
}

.emb-results {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  overflow: hidden;
}

.emb-result-head {
  font-size: 10px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  padding: 7px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.emb-result-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.emb-result-row:last-child {
  border-bottom: none;
}

.emb-result-row.top {
  color: var(--vp-c-text-1);
  background: rgba(52, 228, 176, 0.05);
}

.emb-rank {
  width: 14px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  flex-shrink: 0;
}

.emb-result-row.top .emb-rank {
  color: var(--vp-c-brand-1);
  font-weight: 800;
}

.emb-text {
  flex: 1;
  line-height: 1.5;
}

.emb-score {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  flex-shrink: 0;
  color: var(--vp-c-text-2);
}

.emb-result-row.top .emb-score {
  color: var(--vp-c-brand-1);
}

.emb-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 640px) {
  .emb-body {
    grid-template-columns: 1fr;
  }
}
</style>
