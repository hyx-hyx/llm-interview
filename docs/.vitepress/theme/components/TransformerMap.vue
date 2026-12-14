<script setup>
import { computed, ref } from 'vue'

const modules = [
  {
    id: 'embed',
    name: 'Token Embedding',
    zh: '词嵌入',
    desc: '把 Token ID 查表变成向量',
    points: [
      '形状：词表大小 × d_model，d 常用 768~8192',
      '同一词在不同上下文里初始向量相同——上下文化靠后面的注意力层',
      '输入嵌入与输出投影常共享权重（weight tying），省参数'
    ],
    pitfall: '词表越大，嵌入层参数越多；多语言模型词表可达 25 万'
  },
  {
    id: 'pos',
    name: 'Position Encoding',
    zh: '位置编码',
    desc: '给「无序的集合」注入顺序信息',
    points: [
      '注意力本身是置换不变的——不打位置标签，模型分不清「猫追狗」和「狗追猫」',
      '经典方案：正弦位置编码（固定）、可学习位置嵌入',
      '现代主流：RoPE 旋转位置编码（把位置编码进 Q/K 的旋转角），支持长度外推'
    ],
    pitfall: '超出训练长度的外推能力取决于编码方案与训练策略，不是「窗口写多大就有多准」'
  },
  {
    id: 'attn',
    name: 'Multi-Head Attention',
    zh: '多头注意力',
    desc: '块内信息交互的核心',
    points: [
      'Q/K/V 同源投影，多头并行，捕捉不同关系模式',
      'Decoder 使用因果掩码：每个位置只能看到自己和左侧',
      '计算复杂度 O(n²)，长上下文成本的根源'
    ],
    pitfall: '因果掩码写错 = 训练时偷看答案，loss 很低但推理全崩'
  },
  {
    id: 'residual',
    name: 'Residual + LayerNorm',
    zh: '残差与归一化',
    desc: '让几十层网络可以稳定训练',
    points: [
      '残差连接给出梯度直通路径，缓解深层退化',
      'LayerNorm 在特征维归一化，与 batch 大小无关，适合变长序列',
      'Pre-LN（Norm 在前）训练更稳，是现代默认；Post-LN 需 warmup 辅助'
    ],
    pitfall: 'RMSNorm 是 LayerNorm 的简化版（省去均值中心化），LLaMA 等模型在用'
  },
  {
    id: 'ffn',
    name: 'Feed-Forward Network',
    zh: '前馈网络',
    desc: '逐位置的非线性变换',
    points: [
      '两层 MLP：d → 4d → d，先升维再降维',
      '参数约占整个模型 2/3——「模型知识」主要存在这里',
      '现代变体：SwiGLU 门控激活（LLaMA 系），效果更好但多一组权重'
    ],
    pitfall: 'FFN 是逐位置的，不跨 Token 交互——跨 Token 信息全靠注意力'
  },
  {
    id: 'head',
    name: 'Output Head',
    zh: '输出投影',
    desc: '把隐藏状态映射回词表上的分布',
    points: [
      '隐状态 × 词表矩阵 → 每个 Token 的 logits',
      'logits 过 softmax（带温度）得到概率分布，再交给采样策略',
      '常与输入嵌入共享权重，减少参数量'
    ],
    pitfall: '大词表下输出投影的显存与计算不可忽视，推理框架会做融合与量化'
  }
]

const activeId = ref('pos')
const active = computed(() => modules.find((m) => m.id === activeId.value))

function select(id) {
  activeId.value = id
}
</script>

<template>
  <div class="tmap">
    <div class="tmap-stack">
      <div class="tmap-stack-label">Decoder-only 结构 · 自下而上</div>
      <button
        v-for="m in modules"
        :key="m.id"
        class="tmap-node"
        :class="{ active: m.id === activeId }"
        @click="select(m.id)"
      >
        <span class="tmap-node-name">{{ m.name }}</span>
        <span class="tmap-node-zh">{{ m.zh }}</span>
      </button>
      <div class="tmap-loop">↑ 以上 attention + FFN 组成的 Block 重复 N 层（常见 28~80 层）</div>
    </div>

    <div class="tmap-detail">
      <div class="tmap-detail-head">
        <b>{{ active.name }}</b>
        <span>{{ active.zh }}</span>
      </div>
      <p class="tmap-desc">{{ active.desc }}</p>
      <ul>
        <li v-for="(p, i) in active.points" :key="i">{{ p }}</li>
      </ul>
      <div class="tmap-pitfall">
        <span class="tmap-pitfall-label">注意</span>
        {{ active.pitfall }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.tmap {
  display: grid;
  grid-template-columns: 1fr 1.25fr;
  gap: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  background: linear-gradient(160deg, rgba(52, 228, 176, 0.05), rgba(108, 140, 255, 0.04));
}

.tmap-stack {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.tmap-stack-label {
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  margin-bottom: 2px;
}

.tmap-node {
  display: flex;
  align-items: baseline;
  gap: 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg-soft);
  padding: 9px 12px;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
  text-align: left;
}

.tmap-node:hover {
  border-color: var(--vp-c-brand-1);
}

.tmap-node.active {
  border-color: var(--vp-c-brand-1);
  background: rgba(52, 228, 176, 0.1);
}

.tmap-node-name {
  font-size: 12.5px;
  font-weight: 700;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}

.tmap-node.active .tmap-node-name {
  color: var(--vp-c-brand-1);
}

.tmap-node-zh {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.tmap-loop {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
  text-align: center;
  padding-top: 4px;
  line-height: 1.6;
}

.tmap-detail {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  padding: 16px;
  align-self: start;
}

.tmap-detail-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 6px;
}

.tmap-detail-head b {
  font-size: 14.5px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
}

.tmap-detail-head span {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.tmap-desc {
  margin: 0 0 10px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.tmap-detail ul {
  margin: 0 0 12px;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tmap-detail li {
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.tmap-pitfall {
  font-size: 12px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
  background: rgba(255, 180, 84, 0.07);
  border: 1px solid rgba(255, 180, 84, 0.25);
  border-radius: 8px;
  padding: 8px 10px;
}

.tmap-pitfall-label {
  color: #ffb454;
  font-weight: 800;
  font-size: 11px;
  margin-right: 6px;
  font-family: var(--vp-font-family-mono);
}

@media (max-width: 760px) {
  .tmap {
    grid-template-columns: 1fr;
  }
}
</style>
