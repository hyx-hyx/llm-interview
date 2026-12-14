<script setup>
import { computed, ref } from 'vue'

const windows = [
  { name: '8k', value: 8192 },
  { name: '32k', value: 32768 },
  { name: '128k', value: 131072 }
]
const win = ref(32768)

const systemPrompt = ref(800)
const tools = ref(1200)
const history = ref(4000)
const docs = ref(16000)
const output = ref(2000)

const used = computed(() => systemPrompt.value + tools.value + history.value + docs.value + output.value)
const pct = computed(() => (used.value / win.value) * 100)
const over = computed(() => used.value > win.value)
const remaining = computed(() => win.value - used.value)

const parts = computed(() => [
  { name: 'System Prompt', val: systemPrompt.value, color: '#8b5cf6' },
  { name: '工具定义', val: tools.value, color: '#6c8cff' },
  { name: '对话历史', val: history.value, color: '#34e4b0' },
  { name: '检索文档', val: docs.value, color: '#ffb454' },
  { name: '预留输出', val: output.value, color: '#ff7ab6' }
])

const advice = computed(() => {
  if (over.value) {
    const tips = []
    if (docs.value > win.value * 0.3) tips.push('检索文档占比过高：先重排序，只保留 Top-3 片段，或做摘要压缩')
    if (history.value > win.value * 0.2) tips.push('对话历史过长：滚动摘要（把前 N 轮压成一段摘要）+ 保留最近几轮原文')
    if (tools.value > win.value * 0.15) tips.push('工具定义过多：按当前意图动态注入相关工具的子集')
    if (!tips.length) tips.push('总量超限：优先压缩历史与文档，system prompt 通常不可省')
    return tips
  }
  if (pct.value > 85) return ['已用超过 85%，注意为多轮对话的后续增长留余量']
  return []
})
</script>

<template>
  <div class="ctx-demo">
    <div class="ctx-header">
      <span class="ctx-header-label">上下文窗口</span>
      <div class="ctx-window-btns">
        <button
          v-for="w in windows"
          :key="w.value"
          class="ctx-window-btn"
          :class="{ active: win === w.value }"
          @click="win = w.value"
        >
          {{ w.name }}
        </button>
      </div>
    </div>

    <div class="ctx-stack-wrap">
      <div class="ctx-stack" :class="{ over }">
        <div
          v-for="p in parts"
          :key="p.name"
          class="ctx-seg"
          :style="{ width: Math.min(100, (p.val / win) * 100) + '%', background: p.color }"
        ></div>
      </div>
      <div class="ctx-meta">
        <span>已用 {{ (used / 1000).toFixed(1) }}k / {{ (win / 1000).toFixed(0) }}k</span>
        <span :class="over ? 'ctx-over' : remaining < win * 0.1 ? 'ctx-warn' : 'ctx-ok'">
          {{ over ? '超出 ' + ((used - win) / 1000).toFixed(1) + 'k！' : '剩余 ' + (remaining / 1000).toFixed(1) + 'k' }}
        </span>
      </div>
    </div>

    <div class="ctx-sliders">
      <label v-for="(p, i) in parts" :key="p.name">
        <span><i class="ctx-dot" :style="{ background: p.color }"></i>{{ p.name }} <b>{{ (p.val / 1000).toFixed(1) }}k</b></span>
        <input
          :value="p.val"
          type="range"
          min="0"
          :max="Math.min(64000, win)"
          step="200"
          @input="(e) => {
            const v = Number(e.target.value)
            if (i === 0) systemPrompt = v
            else if (i === 1) tools = v
            else if (i === 2) history = v
            else if (i === 3) docs = v
            else output = v
          }"
        />
      </label>
    </div>

    <div v-if="advice.length" class="ctx-advice" :class="{ danger: over }">
      <span class="ctx-advice-label">{{ over ? '超限警告' : '优化建议' }}</span>
      <ul>
        <li v-for="(a, i) in advice" :key="i">{{ a }}</li>
      </ul>
    </div>

    <p class="ctx-hint">
      上下文不是「越大越好」：每多一个 Token 都要付出注意力计算与 KV Cache 显存，而且关键信息会被稀释。工程上真正的问题是——把有限的预算花在哪。
    </p>
  </div>
</template>

<style scoped>
.ctx-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.ctx-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.ctx-header-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.ctx-window-btns {
  display: flex;
  gap: 6px;
}

.ctx-window-btn {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  border-radius: 7px;
  padding: 4px 12px;
  font-size: 11.5px;
  font-family: var(--vp-font-family-mono);
  cursor: pointer;
  transition: all 0.2s;
}

.ctx-window-btn.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
  font-weight: 700;
}

.ctx-stack-wrap {
  margin-bottom: 14px;
}

.ctx-stack {
  height: 26px;
  border-radius: 8px;
  background: rgba(148, 163, 184, 0.1);
  display: flex;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
}

.ctx-stack.over {
  border-color: rgba(255, 122, 182, 0.6);
  box-shadow: 0 0 0 1px rgba(255, 122, 182, 0.35);
}

.ctx-seg {
  height: 100%;
  transition: width 0.25s ease;
  min-width: 1px;
}

.ctx-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.ctx-ok {
  color: var(--vp-c-brand-1);
}

.ctx-warn {
  color: #ffb454;
}

.ctx-over {
  color: #ff7ab6;
  font-weight: 700;
}

.ctx-sliders {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  margin-bottom: 14px;
}

.ctx-sliders label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 10.5px;
  color: var(--vp-c-text-2);
}

.ctx-sliders b {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-weight: 600;
}

.ctx-sliders input[type='range'] {
  accent-color: var(--vp-c-brand-1);
}

.ctx-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 2px;
  margin-right: 4px;
  vertical-align: 1px;
}

.ctx-advice {
  background: rgba(255, 180, 84, 0.07);
  border: 1px solid rgba(255, 180, 84, 0.25);
  border-radius: 9px;
  padding: 10px 12px;
  margin-bottom: 10px;
}

.ctx-advice.danger {
  background: rgba(255, 122, 182, 0.08);
  border-color: rgba(255, 122, 182, 0.35);
}

.ctx-advice-label {
  font-size: 10.5px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: #ffb454;
}

.ctx-advice.danger .ctx-advice-label {
  color: #ff7ab6;
}

.ctx-advice ul {
  margin: 6px 0 0;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ctx-advice li {
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.ctx-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 720px) {
  .ctx-sliders {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
