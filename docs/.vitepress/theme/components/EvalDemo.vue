<script setup>
import { computed, ref } from 'vue'

const good = {
  answer: '退款需要在签收后 7 天内申请，且商品未拆封。',
  docs: [
    { text: '签收后 7 天内可申请无理由退款，商品需保持未拆封状态。', relevant: true },
    { text: '会员积分可在退款时按比例退回。', relevant: false },
    { text: '发票将在退款完成后 3 个工作日内重新开具。', relevant: false }
  ],
  scores: { faithfulness: 1.0, relevancy: 0.94, precision: 0.33, recall: 0.85 }
}

const bad = {
  answer: '退款随时可以申请，拆封后也能全额退，积分双倍返还。',
  docs: [
    { text: '签收后 7 天内可申请无理由退款，商品需保持未拆封状态。', relevant: true },
    { text: '会员积分可在退款时按比例退回。', relevant: false },
    { text: '发票将在退款完成后 3 个工作日内重新开具。', relevant: false }
  ],
  scores: { faithfulness: 0.2, relevancy: 0.71, precision: 0.33, recall: 0.85 }
}

const isGood = ref(true)
const scene = computed(() => (isGood.value ? good : bad))
const openCard = ref('faithfulness')

const metrics = computed(() => [
  {
    id: 'faithfulness',
    name: 'Faithfulness',
    zh: '忠实度',
    val: scene.value.scores.faithfulness,
    calc: isGood.value
      ? '答案拆成 3 个 claim：7 天内 ✓、未拆封 ✓、签收后 ✓ —— 全部在上下文中找到依据，1.0'
      : '答案 3 个 claim：随时可退 ✗（文档说 7 天）、拆封可退 ✗（文档说未拆封）、积分双倍 ✗（文档说按比例）—— 全无依据，0.2',
    tip: '反幻觉核心指标：答案的每个断言是否都能被检索内容支持'
  },
  {
    id: 'relevancy',
    name: 'Answer Relevancy',
    zh: '答案相关性',
    val: scene.value.scores.relevancy,
    calc: isGood.value
      ? '把答案反向生成问题，与原问题语义相似度 0.94 —— 回答切题、无废话'
      : '答案偏题且夹带无关承诺（积分双倍），反向生成的问题偏离原问题，0.71',
    tip: '衡量「答对题」而非「答得对」——与忠实度互补'
  },
  {
    id: 'precision',
    name: 'Context Precision',
    zh: '上下文精确率',
    val: scene.value.scores.precision,
    calc: '3 个片段中只有第 1 个与问题相关 → 1/3 = 0.33（如果相关片段排在后面，指标还会更低）',
    tip: '检索质量：相关片段是否被排到前面——决定上下文窗口的利用效率'
  },
  {
    id: 'recall',
    name: 'Context Recall',
    zh: '上下文召回率',
    val: scene.value.scores.recall,
    calc: '标准答案需要「7 天」「未拆封」两个要点，均被检索到 → 2/2，加权后 0.85（要点覆盖但表述有出入）',
    tip: '检索完整性：回答问题所需的知识是否都被召回'
  }
])

function open(id) {
  openCard.value = openCard.value === id ? '' : id
}
</script>

<template>
  <div class="eval-demo">
    <div class="eval-switch">
      <button class="eval-switch-btn" :class="{ active: isGood }" @click="isGood = true">好回答</button>
      <button class="eval-switch-btn bad" :class="{ active: !isGood }" @click="isGood = false">幻觉回答</button>
    </div>

    <div class="eval-scene">
      <div class="eval-q">问：退款政策是什么？</div>
      <div class="eval-answer" :class="{ hallu: !isGood }">{{ scene.answer }}</div>
    </div>

    <div class="eval-docs">
      <div v-for="(d, i) in scene.docs" :key="i" class="eval-doc" :class="{ hit: d.relevant }">
        <span class="eval-doc-idx">#{{ i + 1 }}</span>
        {{ d.text }}
        <span v-if="d.relevant" class="eval-doc-tag">相关</span>
      </div>
    </div>

    <div class="eval-cards">
      <button
        v-for="m in metrics"
        :key="m.id"
        class="eval-card"
        :class="{ active: openCard === m.id }"
        @click="open(m.id)"
      >
        <div class="eval-card-head">
          <span class="eval-card-name">{{ m.name }}</span>
          <span class="eval-card-val" :class="m.val > 0.7 ? 'ok' : 'low'">{{ m.val.toFixed(2) }}</span>
        </div>
        <div class="eval-card-zh">{{ m.zh }}</div>
        <div class="eval-card-bar">
          <div
            class="eval-card-fill"
            :class="m.val > 0.7 ? 'ok' : 'low'"
            :style="{ width: m.val * 100 + '%' }"
          ></div>
        </div>
        <div v-if="openCard === m.id" class="eval-card-calc">
          <p>{{ m.calc }}</p>
          <p class="eval-card-tip">{{ m.tip }}</p>
        </div>
      </button>
    </div>

    <p class="eval-hint">
      点指标卡看计算过程，切换「幻觉回答」看 Faithfulness 如何暴跌——这就是「LLM 说得很顺」和「LLM 说得有据」的区别。
    </p>
  </div>
</template>

<style scoped>
.eval-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.eval-switch {
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
}

.eval-switch-btn {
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

.eval-switch-btn.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
}

.eval-switch-btn.bad.active {
  border-color: #ff7ab6;
  color: #ff7ab6;
  background: rgba(255, 122, 182, 0.1);
}

.eval-scene {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  padding: 12px 14px;
  margin-bottom: 10px;
}

.eval-q {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  margin-bottom: 6px;
}

.eval-answer {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
  border-left: 3px solid var(--vp-c-brand-1);
  padding-left: 10px;
}

.eval-answer.hallu {
  border-left-color: #ff7ab6;
}

.eval-docs {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.eval-doc {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-soft);
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 7px 10px;
}

.eval-doc.hit {
  border-color: rgba(52, 228, 176, 0.3);
  color: var(--vp-c-text-2);
}

.eval-doc-idx {
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  flex-shrink: 0;
}

.eval-doc-tag {
  font-size: 10px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  margin-left: auto;
  flex-shrink: 0;
}

.eval-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.eval-card {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  padding: 10px 12px;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: border-color 0.2s;
}

.eval-card:hover,
.eval-card.active {
  border-color: var(--vp-c-brand-1);
}

.eval-card-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 2px;
}

.eval-card-name {
  font-size: 11.5px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}

.eval-card-val {
  font-size: 14px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
}

.eval-card-val.ok {
  color: var(--vp-c-brand-1);
}

.eval-card-val.low {
  color: #ff7ab6;
}

.eval-card-zh {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
  margin-bottom: 7px;
}

.eval-card-bar {
  height: 6px;
  border-radius: 3px;
  background: rgba(148, 163, 184, 0.12);
  overflow: hidden;
}

.eval-card-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.eval-card-fill.ok {
  background: linear-gradient(90deg, #34e4b0, #6c8cff);
}

.eval-card-fill.low {
  background: linear-gradient(90deg, #ffb454, #ff7ab6);
}

.eval-card-calc {
  margin-top: 8px;
  border-top: 1px dashed var(--vp-c-divider);
  padding-top: 8px;
}

.eval-card-calc p {
  margin: 0 0 6px;
  font-size: 11px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.eval-card-calc p.eval-card-tip {
  margin: 0;
  color: var(--vp-c-text-3);
}

.eval-hint {
  margin: 12px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 640px) {
  .eval-cards {
    grid-template-columns: 1fr;
  }
}
</style>
