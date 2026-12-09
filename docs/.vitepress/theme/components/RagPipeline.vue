<script setup>
import { ref, computed } from 'vue'

const stages = [
  {
    id: 'rewrite',
    name: '查询改写',
    en: 'Rewrite',
    icon: '✎',
    desc: '把用户问题变成检索友好的查询',
    decisions: [
      '多轮对话先做指代消解：「它」→「上文提到的 HNSW 索引」',
      'HyDE：先让模型生成假设答案，再用假设答案去检索',
      'Multi-Query：生成多个同义问法，扩大召回面'
    ],
    pitfalls: '改写过度会偏离原意；多路改写需要用 RRF 融合分数，而不是简单拼接'
  },
  {
    id: 'chunk',
    name: '分块',
    en: 'Chunk',
    icon: '▤',
    desc: '决定知识以什么粒度被检索',
    decisions: [
      '固定窗口：简单可控，但会切断句子',
      '语义分块：按段落/主题边界切，块大小不均',
      '父子块（Small-to-Big）：用小块检索，命中后返回大块上下文'
    ],
    pitfalls: '块太小丢上下文、块太大引入噪声；换块策略必须重跑评估集'
  },
  {
    id: 'embed',
    name: '嵌入',
    en: 'Embed',
    icon: '◈',
    desc: '把文本映射成高维语义向量',
    decisions: [
      '中文优先 BGE-M3 / GTE / E5 等开源模型',
      '对称 vs 非对称检索：问题和文档是否同一个编码器',
      '维度与精度权衡：768 维通常够用，更高维更贵'
    ],
    pitfalls: '嵌入模型必须与语料语言匹配；换模型意味着整个索引都要重建'
  },
  {
    id: 'index',
    name: '索引',
    en: 'Index',
    icon: '⬡',
    desc: '让百万级向量检索保持毫秒级',
    decisions: [
      'HNSW：图索引，召回高、内存大（最常用）',
      'IVF / PQ：倒排 + 量化，省内存但需要调参',
      '混合索引：向量库 + BM25 倒排并存，供融合检索'
    ],
    pitfalls: 'ANN 是近似检索，调高召回会牺牲延迟；记得做元数据过滤（权限/时间）'
  },
  {
    id: 'retrieve',
    name: '检索',
    en: 'Retrieve',
    icon: '◎',
    desc: '召回候选片段，宁多勿漏',
    decisions: [
      '向量检索：语义相近，但可能漏掉精确关键词',
      'BM25：精确匹配术语（型号、错误码）不可替代',
      '混合检索：两路召回后用 RRF 融合排名'
    ],
    pitfalls: '召回阶段 K 要大（20-50），把筛选交给重排，不要在这里追求精度'
  },
  {
    id: 'rerank',
    name: '重排',
    en: 'Rerank',
    icon: '⇅',
    desc: '对候选精排，只把最好的送进 Prompt',
    decisions: [
      'Cross-Encoder（bge-reranker）：问题和片段成对打分，精度最高',
      'LLM 重排：效果强但贵且慢，适合高价值场景',
      '两阶段架构：检索求全，重排求精，按 K=top-3~5 收口'
    ],
    pitfalls: '重排是延迟大户（几十毫秒到几百毫秒）；候选太多会把成本吃光'
  },
  {
    id: 'generate',
    name: '生成',
    en: 'Generate',
    icon: '✍',
    desc: '约束模型只依据上下文作答',
    decisions: [
      '系统提示明确：仅使用上下文，不足则明确拒答',
      '引用编号：每个结论标注来源片段，便于溯源',
      '上下文压缩：去重、按相关性排序后拼接'
    ],
    pitfalls: '上下文越长，「Lost in the Middle」越明显——关键片段放头尾；温度别太高'
  },
  {
    id: 'evaluate',
    name: '评估',
    en: 'Evaluate',
    icon: '◷',
    desc: '把「感觉还行」变成可回归的数字',
    decisions: [
      '检索侧：Recall@K、MRR——召回不到，后面全白搭',
      '生成侧：忠实度（faithfulness）、答案相关性、上下文精度',
      '黄金测试集：真实问题 + 标准答案，每次改动都回归'
    ],
    pitfalls: '只测端到端会无法定位问题；检索和生成必须分开评，才能知道该修哪一段'
  }
]

const activeId = ref('retrieve')
const active = computed(() => stages.find((s) => s.id === activeId.value))

function select(id) {
  activeId.value = id
}
</script>

<template>
  <div class="rag-pipe">
    <div class="pipe-track">
      <button
        v-for="(s, i) in stages"
        :key="s.id"
        class="pipe-node"
        :class="{ active: s.id === activeId }"
        @click="select(s.id)"
      >
        <span class="pipe-icon">{{ s.icon }}</span>
        <span class="pipe-name">{{ s.name }}</span>
        <span class="pipe-en">{{ s.en }}</span>
        <span v-if="i < stages.length - 1" class="pipe-arrow">→</span>
      </button>
    </div>

    <div class="pipe-detail">
      <div class="pipe-detail-head">
        <b>{{ active.name }}</b>
        <span class="pipe-detail-desc">{{ active.desc }}</span>
      </div>
      <div class="pipe-cols">
        <div class="pipe-col">
          <div class="pipe-col-title good">关键决策</div>
          <ul>
            <li v-for="(d, i) in active.decisions" :key="i">{{ d }}</li>
          </ul>
        </div>
        <div class="pipe-col">
          <div class="pipe-col-title warn">常见坑</div>
          <p class="pipe-pitfall">{{ active.pitfalls }}</p>
        </div>
      </div>
    </div>

    <p class="pipe-hint">点击流水线节点，看每一步的关键决策与常见坑。真实生产链路通常是「检索求全、重排求精」的两阶段架构。</p>
  </div>
</template>

<style scoped>
.rag-pipe {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.pipe-track {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.pipe-node {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  padding: 9px 12px 7px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
  color: var(--vp-c-text-2);
}

.pipe-node:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}

.pipe-node.active {
  border-color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
  color: var(--vp-c-brand-1);
  box-shadow: 0 4px 14px rgba(52, 228, 176, 0.15);
}

.pipe-icon {
  font-size: 14px;
  line-height: 1;
}

.pipe-name {
  font-size: 13px;
  font-weight: 700;
}

.pipe-en {
  font-size: 9.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  line-height: 1;
}

.pipe-arrow {
  position: absolute;
  right: -9px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--vp-c-text-3);
  font-size: 11px;
  pointer-events: none;
}

.pipe-detail {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  padding: 16px;
}

.pipe-detail-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.pipe-detail-head b {
  font-size: 15px;
  color: var(--vp-c-brand-1);
}

.pipe-detail-desc {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.pipe-cols {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 16px;
}

.pipe-col-title {
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 6px;
}

.pipe-col-title.good {
  color: var(--vp-c-brand-1);
}

.pipe-col-title.warn {
  color: #ffb454;
}

.pipe-col ul {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.pipe-col li {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.pipe-pitfall {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.pipe-hint {
  margin: 14px 0 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

@media (max-width: 640px) {
  .pipe-cols {
    grid-template-columns: 1fr;
  }
}
</style>
