<div align="center">

# 图解大模型面试

**用动画把原理讲到根上**

不背八股。每个机制一个可交互动画，每条知识点配完整追问链。

**[在线阅读](https://hyx-hyx.github.io/llm-interview/)** · **[GitHub 仓库](https://github.com/hyx-hyx/llm-interview)** · **[English](README.en.md)**

</div>

## 为什么做这个项目

大模型面试资料大多有两个问题：

- **只给答案，不给机制**——背下来就忘，追问一层就露馅；
- **只讲结论，不讲代价**——说「用 RAG」，却说不清什么时候不该用。

这个项目用 VitePress + 自研 Vue 动画组件，把每个高频考点做成「可交互演示 + 追问链」：
先动手建立直觉，再层层追问到边界条件，最后给出一句话的面试口径。

## 章节

| 章节 | 主题 | 状态 |
| --- | --- | --- |
| 第一章 | [Token 与上下文窗口](docs/chapters/token.md) | ✅ |
| 第二章 | [注意力机制](docs/chapters/attention.md) · [Transformer 全景](docs/chapters/transformer.md) · [MoE 混合专家](docs/chapters/moe.md) · [长上下文与位置外推](docs/chapters/long-context.md) | ✅ |
| 第三章 | [提示词工程](docs/chapters/prompt-engineering.md) · [嵌入与向量检索](docs/chapters/embedding-retrieval.md) · [RAG 全流程](docs/chapters/rag.md) · [Agent 与 MCP](docs/chapters/agent-mcp.md) · [多 Agent 协作](docs/chapters/multi-agent.md) · [多模态](docs/chapters/multimodal.md) | ✅ |
| 第四章 | [采样与解码](docs/chapters/sampling.md) · [微调与 LoRA](docs/chapters/finetune.md) · [推理优化](docs/chapters/inference.md) · [上下文工程](docs/chapters/context-engineering.md) · [评估与观测](docs/chapters/evaluation.md) | ✅ |
| 第五章 | [预训练与 Scaling Laws](docs/chapters/pretraining.md) · [对齐方法：RLHF/DPO/GRPO](docs/chapters/alignment.md) · [推理模型与 Test-time Compute](docs/chapters/reasoning-models.md) · [安全与对齐](docs/chapters/security.md) | ✅ |

20 篇正文 × 20 个交互组件，覆盖「基础 → 架构 → 应用 → 工程 → 训练前沿」完整面试体系。

## 本地运行

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 产物在 docs/.vitepress/dist
```

## 写一章新内容

1. 在 `docs/chapters/` 新建 Markdown；
2. 需要交互演示时，在 `docs/.vitepress/theme/components/` 写一个自包含的 `.vue` 组件（`<style scoped>`，使用 VitePress 的 CSS 变量适配深浅色），在 `theme/index.mjs` 注册后即可在 Markdown 中直接使用；
3. 在 `docs/.vitepress/config.mjs` 的侧边栏登记。

动画组件规范：**交互优先于自动播放**——让读者自己拨参数、看到结果变化，而不是被动看完一段动画。

## License

MIT
