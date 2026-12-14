<script setup>
import { computed, ref } from 'vue'

const methods = [
  {
    id: 'ppo',
    name: 'RLHF (PPO)',
    steps: [
      { role: '偏好数据', task: '收集对比', detail: '人工标注 chosen / rejected 回答' },
      { role: '奖励模型', task: '训练 RM', detail: 'Bradley-Terry 模型学打分' },
      { role: 'PPO 训练', task: '优化策略', detail: '策略对自己生成结果拿 RM 分，KL 约束防止跑偏' }
    ],
    models: '4 个（策略 / 参考 / 奖励 / 价值）',
    mem: '最高：7B 模型需要 4×模型副本',
    data: '偏好对（离线）+ 策略在线生成',
    pros: ['直接优化人类偏好', '在线探索，信号持续'],
    cons: ['显存与工程复杂度最高', 'Reward hacking、KL 崩溃、训练不稳定'],
    fit: '资源充足、追求对齐上限（对话产品）'
  },
  {
    id: 'dpo',
    name: 'DPO',
    steps: [
      { role: '偏好数据', task: '收集对比', detail: '与 RLHF 相同的 chosen / rejected 数据' },
      { role: '对比损失', task: '直接优化', detail: '提高 chosen 概率、压低 rejected 概率，隐式带 KL 约束' }
    ],
    models: '2 个（策略 / 参考），参考可省',
    mem: '低：无需奖励模型与价值模型',
    data: '偏好对（完全离线）',
    pros: ['实现简单、训练稳定', '显存与工程量大幅下降'],
    cons: ['纯离线，无法在线探索', '对数据质量与分布敏感'],
    fit: '中小团队的首选（SFT 之后的默认一步）'
  },
  {
    id: 'grpo',
    name: 'GRPO',
    steps: [
      { role: '同一问题', task: '采样 G 个回答', detail: '策略对一个问题并行生成多条答案' },
      { role: '组内打分', task: '计算相对优势', detail: '（个体得分 - 组均值）/ 组标准差，无需价值模型' },
      { role: '策略更新', task: '强化好回答', detail: '可验证奖励（数学对错/代码单测）直接当分' }
    ],
    models: '1~2 个（策略 / 参考）',
    mem: '中：省掉价值模型，但采样开销大',
    data: '问题集 + 可验证奖励函数（在线采样）',
    pros: ['省价值模型、显存友好', '天然适合可验证任务（数学/代码）'],
    cons: ['每题采样 G 条，推理成本高', '组大小与奖励设计敏感'],
    fit: '推理模型训练（R1 类）、数学代码领域'
  }
]

const m = ref('ppo')
const current = computed(() => methods.find((x) => x.id === m.value))
</script>

<template>
  <div class="al-demo">
    <div class="al-tabs">
      <button
        v-for="x in methods"
        :key="x.id"
        class="al-tab"
        :class="{ active: m === x.id }"
        @click="m = x.id"
      >
        {{ x.name }}
      </button>
    </div>

    <div class="al-steps">
      <template v-for="(s, i) in current.steps" :key="i">
        <div class="al-step">
          <div class="al-step-role">{{ s.role }}</div>
          <div class="al-step-task">{{ s.task }}</div>
          <div class="al-step-detail">{{ s.detail }}</div>
        </div>
        <div v-if="i < current.steps.length - 1" class="al-arrow">→</div>
      </template>
    </div>

    <div class="al-facts">
      <div class="al-fact">
        <span class="al-fact-label">模型数量</span>
        <span class="al-fact-val">{{ current.models }}</span>
      </div>
      <div class="al-fact">
        <span class="al-fact-label">显存代价</span>
        <span class="al-fact-val">{{ current.mem }}</span>
      </div>
      <div class="al-fact">
        <span class="al-fact-label">数据</span>
        <span class="al-fact-val">{{ current.data }}</span>
      </div>
    </div>

    <div class="al-sides">
      <div class="al-side good">
        <span class="al-side-label">优势</span>
        <span v-for="p in current.pros" :key="p" class="al-chip">{{ p }}</span>
      </div>
      <div class="al-side bad">
        <span class="al-side-label">代价</span>
        <span v-for="c in current.cons" :key="c" class="al-chip">{{ c }}</span>
      </div>
    </div>

    <p class="al-hint">适合：{{ current.fit }}。三者的共同目标都是「提高 chosen 概率、压住 rejected」——区别只在用什么信号、花多少资源。</p>
  </div>
</template>

<style scoped>
.al-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.al-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
}

.al-tab {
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

.al-tab.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
}

.al-steps {
  display: flex;
  align-items: stretch;
  gap: 8px;
  margin-bottom: 12px;
}

.al-step {
  flex: 1;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  padding: 10px 12px;
}

.al-step-role {
  font-size: 10.5px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
  margin-bottom: 3px;
}

.al-step-task {
  font-size: 12px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin-bottom: 4px;
}

.al-step-detail {
  font-size: 11px;
  line-height: 1.6;
  color: var(--vp-c-text-3);
}

.al-arrow {
  display: flex;
  align-items: center;
  color: var(--vp-c-text-3);
  font-size: 14px;
  flex-shrink: 0;
}

.al-facts {
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: var(--vp-c-bg-soft);
  border-radius: 10px;
  padding: 10px 14px;
  margin-bottom: 10px;
}

.al-fact {
  display: flex;
  gap: 10px;
  font-size: 11.5px;
  line-height: 1.5;
}

.al-fact-label {
  width: 64px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  flex-shrink: 0;
}

.al-fact-val {
  color: var(--vp-c-text-2);
}

.al-sides {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

.al-side {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.al-side-label {
  width: 34px;
  font-size: 10.5px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  flex-shrink: 0;
}

.al-side.good .al-side-label {
  color: var(--vp-c-brand-1);
}

.al-side.bad .al-side-label {
  color: #ffb454;
}

.al-chip {
  font-size: 11px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 2px 8px;
}

.al-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 720px) {
  .al-steps {
    flex-direction: column;
  }

  .al-arrow {
    justify-content: center;
    padding: 2px 0;
  }
}
</style>
