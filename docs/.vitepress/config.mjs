import { defineConfig } from 'vitepress'
import mathjax3 from 'markdown-it-mathjax3'

export default defineConfig({
  lang: 'zh-CN',
  title: '图解大模型面试',
  description: '用动画和图解，把大模型面试题讲到根上',
  base: process.env.CI ? '/llm-interview/' : '/',
  markdown: {
    config: (md) => {
      md.use(mathjax3)
    }
  },
  vue: {
    template: {
      compilerOptions: {
        isCustomElement: (tag) => tag.startsWith('mjx-')
      }
    }
  },
  head: [
    ['meta', { name: 'theme-color', content: '#0b1020' }]
  ],
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '开始阅读', link: '/chapters/token' }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/hyx-hyx/llm-interview' }
    ],
    sidebar: [
      {
        text: '第一章 · 基础',
        items: [
          { text: 'Token 与上下文窗口', link: '/chapters/token' }
        ]
      },
      {
        text: '第二章 · 架构',
        items: [
          { text: '注意力机制', link: '/chapters/attention' },
          { text: 'Transformer 全景', link: '/chapters/transformer' },
          { text: 'MoE 混合专家', link: '/chapters/moe' },
          { text: '长上下文与位置外推', link: '/chapters/long-context' }
        ]
      },
      {
        text: '第三章 · 应用',
        items: [
          { text: '提示词工程', link: '/chapters/prompt-engineering' },
          { text: '嵌入与向量检索', link: '/chapters/embedding-retrieval' },
          { text: 'RAG 全流程', link: '/chapters/rag' },
          { text: 'Agent 与 MCP', link: '/chapters/agent-mcp' },
          { text: '多 Agent 协作', link: '/chapters/multi-agent' },
          { text: '多模态', link: '/chapters/multimodal' }
        ]
      },
      {
        text: '第四章 · 工程',
        items: [
          { text: '采样与解码策略', link: '/chapters/sampling' },
          { text: '微调与 LoRA', link: '/chapters/finetune' },
          { text: '推理优化', link: '/chapters/inference' },
          { text: '上下文工程', link: '/chapters/context-engineering' },
          { text: '评估与观测', link: '/chapters/evaluation' }
        ]
      },
      {
        text: '第五章 · 训练与前沿',
        items: [
          { text: '预训练与 Scaling Laws', link: '/chapters/pretraining' },
          { text: '对齐方法：RLHF/DPO/GRPO', link: '/chapters/alignment' },
          { text: '推理模型与 Test-time Compute', link: '/chapters/reasoning-models' },
          { text: '安全与对齐', link: '/chapters/security' }
        ]
      }
    ],
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一节', next: '下一节' },
    darkModeSwitchLabel: '外观',
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    lastUpdated: {
      text: '最后更新',
      formatOptions: { dateStyle: 'short', timeStyle: 'short' }
    },
    footer: {
      message: '用动画讲原理，用图解过面试',
      copyright: 'MIT Licensed'
    }
  }
})
