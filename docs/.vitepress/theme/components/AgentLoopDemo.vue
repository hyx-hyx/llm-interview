<script setup>
import { computed, ref } from 'vue'

const steps = [
  { type: 'thought', text: '用户要订餐厅。需要先搜索符合条件（杭州、人均 ≤ 100 元、评分 ≥ 4.5）的餐厅。' },
  { type: 'action', tool: 'search_restaurants', args: '{ city: "杭州", price_max: 100, rating_min: 4.5 }' },
  { type: 'observation', text: '返回 3 家：小江南（4.8 分，¥88）、桂语山房（4.6 分，¥95）、弄堂里（4.5 分，¥78）。' },
  { type: 'thought', text: '小江南评分最高且价格达标。需要确认明天 12:00 是否有 2 人位。' },
  { type: 'action', tool: 'check_availability', args: '{ restaurant: "小江南", date: "明天", time: "12:00", party: 2 }' },
  { type: 'observation', text: '明天 12:00 有 2 人位，但需在线支付 50 元定金。' },
  { type: 'thought', text: '用户只说「预约」，没提定金。支付是有副作用的操作，超出授权范围，必须先询问。' },
  { type: 'action', tool: 'ask_user', args: '{ question: "小江南需支付 50 元定金，是否继续？" }' },
  { type: 'observation', text: '用户确认：继续。' },
  { type: 'action', tool: 'book_table', args: '{ restaurant: "小江南", date: "明天", time: "12:00", party: 2 }' },
  { type: 'observation', text: '预约成功，订单号 #A1234，到场凭手机号入场。' },
  { type: 'final', text: '已为您预约「小江南」明天 12:00 的 2 人位（订单 #A1234），定金 50 元已付，到店报手机号即可。' }
]

const visible = ref(0)
const shown = computed(() => steps.slice(0, visible.value))
const done = computed(() => visible.value >= steps.length)

const statusText = computed(() => {
  if (visible.value === 0) return '准备就绪'
  if (done.value) return '任务完成 · 共 ' + steps.length + ' 步'
  return '执行中 · 第 ' + visible.value + ' 步'
})

const labels = { thought: 'Thought 思考', action: 'Action 行动', observation: 'Observation 观察', final: 'Final 最终回答' }

function next() {
  if (!done.value) visible.value++
}
function reset() {
  visible.value = 0
}
</script>

<template>
  <div class="agent-demo">
    <div class="agent-task">
      <span class="agent-task-label">任务</span>
      帮我在杭州找一家明天中午人均 100 以内、评分 4.5 以上的餐厅，并预约 2 人
    </div>

    <div class="agent-timeline">
      <div v-if="visible === 0" class="agent-idle">点击「下一步」，看 Agent 如何一步步思考与调用工具</div>
      <div v-for="(s, i) in shown" :key="i" class="agent-step" :class="s.type">
        <span class="agent-badge">{{ labels[s.type] }}</span>
        <div class="agent-body">
          <code v-if="s.tool" class="agent-tool">{{ s.tool }}<span class="agent-args">({{ s.args }})</span></code>
          <span v-else>{{ s.text }}</span>
        </div>
      </div>
    </div>

    <div class="agent-controls">
      <button v-if="!done" class="agent-btn" @click="next">{{ visible === 0 ? '▶ 开始演示' : '▶ 下一步' }}</button>
      <button v-else class="agent-btn ghost" @click="reset">↺ 重新开始</button>
      <span class="agent-status">{{ statusText }}</span>
    </div>

    <p class="agent-hint">
      注意第 7 步：遇到「支付定金」这种有副作用的操作，Agent 停下来向用户确认——这是生产级 Agent 的安全边界设计，也是面试高频追问点。
    </p>
  </div>
</template>

<style scoped>
.agent-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.agent-task {
  border: 1px solid rgba(255, 180, 84, 0.35);
  background: rgba(255, 180, 84, 0.08);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13.5px;
  color: var(--vp-c-text-1);
  line-height: 1.7;
  margin-bottom: 16px;
}

.agent-task-label {
  display: inline-block;
  font-size: 11px;
  font-weight: 800;
  color: #ffb454;
  margin-right: 8px;
  font-family: var(--vp-font-family-mono);
}

.agent-timeline {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 90px;
}

.agent-idle {
  font-size: 13px;
  color: var(--vp-c-text-3);
  padding: 28px 0;
  text-align: center;
}

.agent-step {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  animation: stepIn 0.3s ease both;
}

@keyframes stepIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.agent-badge {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  letter-spacing: 0.02em;
  border-radius: 6px;
  padding: 3px 7px;
  margin-top: 1px;
}

.agent-step.thought .agent-badge {
  color: #8fa7ff;
  background: rgba(108, 140, 255, 0.12);
  border: 1px solid rgba(108, 140, 255, 0.3);
}

.agent-step.action .agent-badge {
  color: #ffb454;
  background: rgba(255, 180, 84, 0.1);
  border: 1px solid rgba(255, 180, 84, 0.3);
}

.agent-step.observation .agent-badge {
  color: #34e4b0;
  background: rgba(52, 228, 176, 0.1);
  border: 1px solid rgba(52, 228, 176, 0.3);
}

.agent-step.final .agent-badge {
  color: #070b14;
  background: #34e4b0;
  border: 1px solid #34e4b0;
}

.agent-body {
  font-size: 13px;
  line-height: 1.75;
  color: var(--vp-c-text-2);
  padding-top: 2px;
}

.agent-step.final .agent-body {
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.agent-tool {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-brand-1);
}

.agent-args {
  color: var(--vp-c-text-3);
}

.agent-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}

.agent-btn {
  border: 1px solid var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.12);
  color: var(--vp-c-brand-1);
  border-radius: 8px;
  padding: 7px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.agent-btn:hover {
  background: rgba(52, 228, 176, 0.2);
}

.agent-btn.ghost {
  border-color: var(--vp-c-divider);
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
}

.agent-status {
  font-size: 12px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.agent-hint {
  margin: 14px 0 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
  line-height: 1.7;
}
</style>
