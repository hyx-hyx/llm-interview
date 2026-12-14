<script setup>
import { computed, ref } from 'vue'

const modes = [
  { id: 'zero', name: '零样本' },
  { id: 'few', name: 'Few-shot' },
  { id: 'cot', name: 'Chain-of-Thought' }
]

const mode = ref('zero')

const contents = {
  zero: {
    prompt: '判断这条评论的情感（正面/负面/中性）：\n「这个产品还行吧」',
    output: '还行吧……这句话有点模糊。可能是中性，也可能略带负面？\n\n（格式不稳定、结论犹豫、下次可能给出不同分类）',
    verdict: '模型靠自己的先验猜，格式与边界都不受控',
    tag: '不稳定'
  },
  few: {
    prompt: '判断评论情感，只输出一个词（正面/负面/中性）。\n\n评论：「质量很差，用两天就坏了」→ 负面\n评论：「超出预期，强烈推荐」→ 正面\n评论：「中规中矩，没什么惊喜」→ 中性\n\n评论：「这个产品还行吧」→',
    output: '中性',
    verdict: '两个示例就锁定了输出格式与「还行吧」的归类边界',
    tag: '格式稳定'
  },
  cot: {
    prompt: '判断评论情感。先列出线索词，再逐步推理，最后输出分类。\n\n评论：「这个产品还行吧」\n\n线索词：还行 → 勉强接受\n推理：没有明显负面词，也没有正面词，态度偏温和犹豫\n分类：',
    output: '线索词：还行（勉强、不强烈）\n推理：无「差/坏」等负面词，也无「推荐/惊喜」等正面词，语气温和迟疑 → 不属于明确正面\n分类：中性\n\n（如果任务更难——如数学或逻辑推理——CoT 会显著提升准确率）',
    verdict: '显式推理步骤让中间过程可检查，错误也能被定位',
    tag: '可解释'
  }
}

const current = computed(() => contents[mode.value])
</script>

<template>
  <div class="pd-demo">
    <div class="pd-tabs">
      <button
        v-for="m in modes"
        :key="m.id"
        class="pd-tab"
        :class="{ active: mode === m.id }"
        @click="mode = m.id"
      >
        {{ m.name }}
      </button>
    </div>

    <div class="pd-panels">
      <div class="pd-panel">
        <div class="pd-panel-label">Prompt</div>
        <pre class="pd-pre">{{ current.prompt }}</pre>
      </div>
      <div class="pd-panel output">
        <div class="pd-panel-label">
          模型输出
          <span class="pd-tag">{{ current.tag }}</span>
        </div>
        <pre class="pd-pre">{{ current.output }}</pre>
      </div>
    </div>

    <p class="pd-hint">{{ current.verdict }}。</p>
  </div>
</template>

<style scoped>
.pd-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.pd-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.pd-tab {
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

.pd-tab.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
}

.pd-panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.pd-panel {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  overflow: hidden;
}

.pd-panel.output {
  border-color: rgba(52, 228, 176, 0.3);
}

.pd-panel-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  padding: 8px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.pd-tag {
  font-size: 10px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
  border: 1px solid rgba(52, 228, 176, 0.3);
  border-radius: 4px;
  padding: 1px 6px;
}

.pd-pre {
  margin: 0;
  padding: 12px;
  font-size: 11.5px;
  line-height: 1.7;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
  white-space: pre-wrap;
  word-break: break-word;
  min-height: 150px;
}

.pd-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 680px) {
  .pd-panels {
    grid-template-columns: 1fr;
  }
}
</style>
