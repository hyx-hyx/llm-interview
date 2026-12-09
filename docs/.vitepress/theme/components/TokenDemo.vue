<script setup>
import { computed, ref } from 'vue'

const text = ref('大模型面试必考：Token 到底是什么？为什么中文更费 Token？')
const mode = ref('subword')

const EN_SUFFIX = ['ization', 'izer', 'ation', 'ing', 'ers', 'ed', 'ly', 'es', 's']

function tokenizeSubword(src) {
  const out = []
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (/[a-zA-Z]/.test(c)) {
      let j = i
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j++
      let word = src.slice(i, j)
      if (word.length >= 8) {
        const lower = word.toLowerCase()
        for (const suf of EN_SUFFIX) {
          if (lower.endsWith(suf) && word.length - suf.length >= 3) {
            out.push(word.slice(0, word.length - suf.length))
            word = word.slice(word.length - suf.length)
            break
          }
        }
      }
      out.push(word)
      i = j
    } else if (/\s/.test(c)) {
      let j = i
      while (j < src.length && /\s/.test(src[j])) j++
      i = j
    } else {
      out.push(c)
      i++
    }
  }
  return out
}

function tokenizeChar(src) {
  return Array.from(src).filter((c) => !/\s/.test(c))
}

function tokenizeWord(src) {
  const m = src.match(/[a-zA-Z]+|\d+|[\u4e00-\u9fa5]|[^\sa-zA-Z0-9\u4e00-\u9fa5]/g)
  return m ? m : []
}

const tokens = computed(() => {
  if (mode.value === 'char') return tokenizeChar(text.value)
  if (mode.value === 'word') return tokenizeWord(text.value)
  return tokenizeSubword(text.value)
})

const charCount = computed(() => Array.from(text.value).filter((c) => !/\s/.test(c)).length)
const ratio = computed(() => (tokens.value.length / (charCount.value || 1)).toFixed(2))
const windowPct = computed(() => Math.min(100, (tokens.value.length / 128000) * 100))

const modeLabel = computed(
  () =>
    ({ char: '按字切分（字符级）', word: '按词切分（词级）', subword: '子词切分（BPE 模拟）' })[mode.value]
)
</script>

<template>
  <div class="tok-demo">
    <div class="tok-input-row">
      <textarea v-model="text" rows="2" spellcheck="false" />
    </div>

    <div class="tok-modes">
      <button
        v-for="m in [
          { id: 'char', label: '按字' },
          { id: 'word', label: '按词' },
          { id: 'subword', label: '子词（真实模型做法）' }
        ]"
        :key="m.id"
        :class="['tok-mode-btn', { active: mode === m.id }]"
        @click="mode = m.id"
      >
        {{ m.label }}
      </button>
    </div>

    <div class="tok-strip">
      <span
        v-for="(t, i) in tokens"
        :key="mode + '-' + i"
        class="tok"
        :style="{ animationDelay: i * 28 + 'ms' }"
        >{{ t }}</span
      >
    </div>

    <div class="tok-stats">
      <span>切分方式：<b>{{ modeLabel }}</b></span>
      <span>Token 数：<b class="hl">{{ tokens.length }}</b></span>
      <span>字符数：<b>{{ charCount }}</b></span>
      <span>每字约 <b class="hl">{{ ratio }}</b> token</span>
    </div>

    <div class="ctx-wrap">
      <div class="ctx-label">
        <span>128k 上下文窗口占用</span>
        <span class="ctx-pct">{{ windowPct.toFixed(3) }}%</span>
      </div>
      <div class="ctx-track">
        <div class="ctx-fill" :style="{ width: Math.max(windowPct, 0.5) + '%' }"></div>
      </div>
      <p class="ctx-note">
        这句话只占窗口的零头；但一份 100 页 PDF 约 12 万 Token，会直接把 128k 窗口塞满——
        这正是 RAG 分块与长上下文成本的由来。
      </p>
    </div>
  </div>
</template>

<style scoped>
.tok-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.tok-input-row textarea {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  padding: 10px 12px;
  font-size: 14px;
  resize: vertical;
  outline: none;
}

.tok-input-row textarea:focus {
  border-color: var(--vp-c-brand-1);
}

.tok-modes {
  display: flex;
  gap: 8px;
  margin: 12px 0;
  flex-wrap: wrap;
}

.tok-mode-btn {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12.5px;
  cursor: pointer;
  transition: all 0.2s;
}

.tok-mode-btn.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.08);
}

.tok-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 14px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  min-height: 56px;
}

.tok {
  display: inline-block;
  padding: 3px 7px;
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
  border: 1px solid rgba(52, 228, 176, 0.28);
  animation: tokPop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes tokPop {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.85);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.tok-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin: 14px 2px 0;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.tok-stats b {
  color: var(--vp-c-text-1);
}

.tok-stats b.hl {
  color: var(--vp-c-brand-1);
  font-size: 15px;
}

.ctx-wrap {
  margin-top: 18px;
}

.ctx-label {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  margin-bottom: 6px;
}

.ctx-pct {
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
}

.ctx-track {
  height: 10px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  overflow: hidden;
}

.ctx-fill {
  height: 100%;
  border-radius: 6px;
  background: linear-gradient(90deg, #34e4b0, #6c8cff);
  transition: width 0.5s ease;
}

.ctx-note {
  margin-top: 10px;
  font-size: 12.5px;
  color: var(--vp-c-text-3);
  line-height: 1.7;
}
</style>
