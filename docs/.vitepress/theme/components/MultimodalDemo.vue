<script setup>
import { computed, ref } from 'vue'

const step = ref(0)
const maxStep = 3

const patchColors = [
  'rgba(108,140,255,0.45)', 'rgba(52,228,176,0.45)', 'rgba(255,180,84,0.45)', 'rgba(255,122,182,0.45)',
  'rgba(52,228,176,0.3)', 'rgba(108,140,255,0.3)', 'rgba(255,122,182,0.3)', 'rgba(255,180,84,0.3)',
  'rgba(255,180,84,0.3)', 'rgba(255,122,182,0.3)', 'rgba(108,140,255,0.3)', 'rgba(52,228,176,0.3)',
  'rgba(255,122,182,0.45)', 'rgba(255,180,84,0.45)', 'rgba(52,228,176,0.45)', 'rgba(108,140,255,0.45)'
]

const steps = [
  '原图先被切成固定大小的网格 Patch（如 14×14 像素一块）',
  '每个 Patch 经视觉编码器映射成一个向量——它就是视觉领域的「Token」',
  '视觉 Token 与文本 Token 拼进同一条序列，一起喂给语言模型',
  '模型对多模态序列做自注意力——图像信息与文字信息在同一空间里交互'
]

const activeStep = computed(() => Math.min(step.value, maxStep))

function next() {
  if (step.value < maxStep) step.value++
}

function reset() {
  step.value = 0
}
</script>

<template>
  <div class="mm-demo">
    <div class="mm-stage">
      <div class="mm-left">
        <div class="mm-img" :class="{ gridded: step >= 1 }">
          <div v-for="(c, i) in patchColors" :key="i" class="mm-patch" :style="{ background: c }"></div>
        </div>
        <div class="mm-img-label">原图（示意）</div>
      </div>

      <div class="mm-right" v-if="step >= 2">
        <div class="mm-seq">
          <span class="mm-special">[BOS]</span>
          <span class="mm-text-token">这张图</span>
          <span class="mm-text-token">里</span>
          <span class="mm-text-token">是什么？</span>
          <template v-if="step >= 2">
            <span class="mm-special img">[IMG]</span>
            <span
              v-for="(c, i) in patchColors"
              :key="i"
              class="mm-vtoken"
              :style="{ background: c, opacity: step >= 3 ? 1 : 0.55 }"
            ></span>
            <span class="mm-special img">[/IMG]</span>
          </template>
        </div>
        <div class="mm-seq-label">多模态 token 序列</div>
      </div>
      <div class="mm-right placeholder" v-else>
        <div class="mm-placeholder-text">视觉信息还没有进入序列</div>
      </div>
    </div>

    <div class="mm-actions">
      <button class="mm-btn" @click="next" :disabled="step >= maxStep">继续 →</button>
      <button class="mm-btn ghost" @click="reset">重置</button>
      <span class="mm-step">步骤 {{ activeStep }} / {{ maxStep }}</span>
    </div>

    <div class="mm-step-desc">
      <span class="mm-step-desc-idx">{{ activeStep }}</span>
      {{ step === 0 ? '点击「继续」，看一张图如何一步步变成 Token' : steps[activeStep - 1] }}
    </div>

    <p class="mm-hint">
      这就是「图像即 Token」：VLM 没有魔法，只是在序列里多插了一段视觉 Token。理解这一点，上下文窗口、注意力复杂度、KV Cache 的所有结论都会自动跟着走——图像占的 Token 越多，价格和显存就越高。
    </p>
  </div>
</template>

<style scoped>
.mm-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.mm-stage {
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 16px;
  margin-bottom: 14px;
  align-items: start;
}

.mm-img {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, 1fr);
  gap: 0;
  width: 150px;
  height: 150px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
}

.mm-img.gridded {
  gap: 2px;
  background: var(--vp-c-bg-soft);
}

.mm-patch {
  transition: all 0.3s;
}

.mm-img-label,
.mm-seq-label {
  font-size: 10.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  text-align: center;
  margin-top: 6px;
}

.mm-right {
  border: 1px dashed var(--vp-c-divider);
  border-radius: 10px;
  padding: 12px;
  min-height: 100px;
}

.mm-right.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
}

.mm-placeholder-text {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.mm-seq {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}

.mm-text-token {
  font-size: 11px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 5px;
  padding: 3px 7px;
}

.mm-special {
  font-size: 10px;
  font-weight: 800;
  font-family: var(--vp-font-family-mono);
  color: #6c8cff;
  background: rgba(108, 140, 255, 0.1);
  border: 1px solid rgba(108, 140, 255, 0.35);
  border-radius: 5px;
  padding: 3px 6px;
}

.mm-special.img {
  color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
  border-color: rgba(52, 228, 176, 0.35);
}

.mm-vtoken {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  transition: opacity 0.3s;
  animation: vtIn 0.3s ease both;
}

@keyframes vtIn {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.7);
  }
}

.mm-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.mm-btn {
  border: 1px solid var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.12);
  color: var(--vp-c-brand-1);
  border-radius: 8px;
  padding: 6px 14px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.mm-btn:hover:not(:disabled) {
  background: rgba(52, 228, 176, 0.2);
}

.mm-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.mm-btn.ghost {
  border-color: var(--vp-c-divider);
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
}

.mm-step {
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.mm-step-desc {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  padding: 9px 12px;
  margin-bottom: 10px;
}

.mm-step-desc-idx {
  font-family: var(--vp-font-family-mono);
  font-weight: 800;
  color: var(--vp-c-brand-1);
  flex-shrink: 0;
}

.mm-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

@media (max-width: 640px) {
  .mm-stage {
    grid-template-columns: 1fr;
  }
}
</style>
