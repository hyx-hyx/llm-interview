<script setup>
import { computed, ref } from 'vue'

const modes = [
  {
    id: 'serial',
    name: '串行链',
    desc: '前一个 Agent 的输出是后一个的输入',
    flow: [
      { role: 'Planner', task: '拆解任务', detail: '「实现登录页」→ 拆成 UI、接口、校验三个子任务' },
      { role: 'Coder', task: '逐项实现', detail: '按子任务依次写代码，每一步依赖上一步产物' },
      { role: 'Reviewer', task: '检查修正', detail: '审查输出，发现问题是回传还是打回规划者' }
    ],
    pros: ['结构简单、可控', '每步可插人工检查点'],
    cons: ['串行等待，延迟叠加', '错误会沿链路放大'],
    fit: '流程固定、质量优先的任务（文档流水线、代码审查）'
  },
  {
    id: 'parallel',
    name: '并行扇出',
    desc: '调度者拆分任务，多个 Agent 同时干活，最后汇总',
    flow: [
      { role: 'Dispatcher', task: '拆分派发', detail: '把任务拆成互不依赖的块，分发给多个 Worker' },
      { role: 'Worker × N', task: '并行执行', detail: '同时检索/分析/写作，互不等待' },
      { role: 'Aggregator', task: '汇总去重', detail: '合并结果、解决冲突、统一格式' }
    ],
    pros: ['延迟低，吞吐高', '天然适合可并行的子任务'],
    cons: ['汇总环节易丢信息', '子任务间无法共享中间状态'],
    fit: '广度检索、多源调研、批量生成（并行调研报告）'
  },
  {
    id: 'hier',
    name: '层级协作',
    desc: '管理者规划、组长分工、成员执行，逐层汇报',
    flow: [
      { role: 'Manager', task: '全局规划', detail: '盯整体目标与验收标准，不碰细节' },
      { role: 'Team Lead', task: '模块拆解', detail: '把模块拆给成员，接口对齐、进度管理' },
      { role: 'Workers', task: '执行汇报', detail: '完成具体任务，向组长汇报结果与问题' }
    ],
    pros: ['适合大规模复杂任务', '职责清晰、可扩展'],
    cons: ['通信开销大，token 成本翻倍', '层级越多，信息失真越严重'],
    fit: '大型项目式任务（多模块系统开发、长报告撰写）'
  }
]

const mode = ref('serial')
const current = computed(() => modes.find((m) => m.id === mode.value))
</script>

<template>
  <div class="ma-demo">
    <div class="ma-tabs">
      <button
        v-for="m in modes"
        :key="m.id"
        class="ma-tab"
        :class="{ active: mode === m.id }"
        @click="mode = m.id"
      >
        {{ m.name }}
      </button>
    </div>

    <div class="ma-desc">{{ current.desc }}</div>

    <div class="ma-flow">
      <template v-for="(f, i) in current.flow" :key="i">
        <div class="ma-node">
          <div class="ma-node-role">{{ f.role }}</div>
          <div class="ma-node-task">{{ f.task }}</div>
          <div class="ma-node-detail">{{ f.detail }}</div>
        </div>
        <div v-if="i < current.flow.length - 1" class="ma-arrow">→</div>
      </template>
    </div>

    <div class="ma-sides">
      <div class="ma-side good">
        <span class="ma-side-label">优势</span>
        <span v-for="p in current.pros" :key="p" class="ma-chip">{{ p }}</span>
      </div>
      <div class="ma-side bad">
        <span class="ma-side-label">代价</span>
        <span v-for="c in current.cons" :key="c" class="ma-chip">{{ c }}</span>
      </div>
    </div>

    <p class="ma-hint">适合：{{ current.fit }}。所有多 Agent 设计最终都要回到一个问题——多出来的协调成本，值不值得。</p>
  </div>
</template>

<style scoped>
.ma-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.ma-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 10px;
}

.ma-tab {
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

.ma-tab.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
}

.ma-desc {
  font-size: 12px;
  color: var(--vp-c-text-2);
  margin-bottom: 14px;
}

.ma-flow {
  display: flex;
  align-items: stretch;
  gap: 8px;
  margin-bottom: 14px;
}

.ma-node {
  flex: 1;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  padding: 10px 12px;
}

.ma-node-role {
  font-size: 11px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
  margin-bottom: 3px;
}

.ma-node-task {
  font-size: 12px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin-bottom: 5px;
}

.ma-node-detail {
  font-size: 11px;
  line-height: 1.6;
  color: var(--vp-c-text-3);
}

.ma-arrow {
  display: flex;
  align-items: center;
  color: var(--vp-c-text-3);
  font-size: 14px;
  flex-shrink: 0;
}

.ma-sides {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

.ma-side {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.ma-side-label {
  width: 34px;
  font-size: 10.5px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  flex-shrink: 0;
}

.ma-side.good .ma-side-label {
  color: var(--vp-c-brand-1);
}

.ma-side.bad .ma-side-label {
  color: #ffb454;
}

.ma-chip {
  font-size: 11px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 2px 8px;
}

.ma-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 720px) {
  .ma-flow {
    flex-direction: column;
  }

  .ma-arrow {
    justify-content: center;
    padding: 2px 0;
  }
}
</style>
